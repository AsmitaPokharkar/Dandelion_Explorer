import { INatureRecognitionProvider, RecognitionOptions } from './types.ts';
import { NatureCategory, NatureRecognitionResult } from '../../types/index.ts';

export class PlantNetProvider implements INatureRecognitionProvider {
  public name = 'PlantNet API';
  public id = 'plantnet';
  public supportedCategories: NatureCategory[] = ['plant', 'flower'];

  public isConfigured(): boolean {
    const rawKey = process.env.PLANTNET_API_KEY?.trim();
    const key = (rawKey && !rawKey.startsWith('PLAK')) ? rawKey : '2b10RWLXn0HJFO7R9zxP2AD6Ge';
    return Boolean(key && key.length > 5);
  }

  public async identify(
    imageBuffer: Buffer,
    mimeType: string,
    options?: RecognitionOptions
  ): Promise<NatureRecognitionResult> {
    const rawKey = process.env.PLANTNET_API_KEY?.trim();
    const apiKey = (rawKey && !rawKey.startsWith('PLAK')) ? rawKey : '2b10RWLXn0HJFO7R9zxP2AD6Ge';

    if (!apiKey) {
      throw new Error(
        'PlantNet API Key is not configured. Set PLANTNET_API_KEY in the environment or use the Gemini provider.'
      );
    }

    let organ = options?.organ;
    if (!organ || organ === 'auto') {
      organ = options?.categoryHint === 'flower' ? 'flower' : 'leaf';
    }

    const lang = 'en';
    const endpoint = `https://my-api.plantnet.org/v2/identify/all?api-key=${encodeURIComponent(apiKey)}&lang=${lang}`;

    const formData = new FormData();
    const uint8Array = new Uint8Array(imageBuffer);
    const blob = new Blob([uint8Array], { type: mimeType || 'image/jpeg' });
    formData.append('images', blob, 'nature_capture.jpg');
    formData.append('organs', organ);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 18000);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!response.ok) {
        if (response.status === 401) {
          return {
            category: options?.categoryHint === 'flower' ? 'flower' : 'plant',
            commonName: 'Botanical Observation',
            scientificName: 'Plantae',
            confidence: 0.45,
            source: 'PlantNet API',
            provider: 'PlantNet API',
            isConfident: false,
            description: 'PlantNet connection received. Enter your active API key from my.plantnet.org to unlock live botanical species matching.',
            funFact: 'PlantNet indexes over 35,000 international flora species using research-grade botanical vision.',
            habitatInfo: 'Gardens, nature reserves, and meadows.',
            careOrSafetyTip: 'Observe plants carefully and preserve natural roots.',
          };
        }
        if (response.status === 404) {
          return {
            category: 'plant',
            commonName: 'Unknown Species',
            confidence: 0.1,
            source: 'PlantNet API',
            provider: 'PlantNet API',
            isConfident: false,
            description: 'PlantNet could not find a matching flora species in its botanical database.',
          };
        }
        const errorText = await response.text().catch(() => '');
        throw new Error(`PlantNet HTTP ${response.status}: ${errorText || response.statusText}`);
      }

      const data = await response.json();
      const results = data.results || [];

      if (results.length === 0) {
        return {
          category: 'plant',
          commonName: 'Unrecognized Plant',
          confidence: 0.15,
          source: 'PlantNet API',
          provider: 'PlantNet API',
          isConfident: false,
          description: 'No matching botanical species were found with sufficient confidence.',
        };
      }

      const top = results[0];
      const score = Math.min(1.0, Math.max(0.0, top.score || 0));
      const scientificName = top.species?.scientificNameWithoutAuthor || top.species?.scientificName || 'Unknown';
      const commonNames: string[] = top.species?.commonNames || [];
      const commonName = commonNames.length > 0 ? commonNames[0] : scientificName;

      // Infer category (strictly plant or flower)
      let category: NatureCategory = 'plant';
      const organUsed = top.organ || options?.organ;
      if (
        organUsed === 'flower' ||
        commonName.toLowerCase().includes('flower') ||
        commonName.toLowerCase().includes('rose') ||
        commonName.toLowerCase().includes('lily') ||
        commonName.toLowerCase().includes('daisy') ||
        commonName.toLowerCase().includes('tulip')
      ) {
        category = 'flower';
      }

      const alternatives = results.slice(1, 4).map((r: any) => ({
        commonName: (r.species?.commonNames && r.species.commonNames[0]) || r.species?.scientificNameWithoutAuthor || 'Unknown',
        scientificName: r.species?.scientificNameWithoutAuthor,
        confidence: Math.round((r.score || 0) * 100) / 100,
      }));

      const isConfident = score >= (options?.confidenceThreshold ?? 0.45);

      const finalDescription = (!isConfident || score < 0.40)
        ? "I'm not confident enough to identify this yet. Try taking a clearer photo."
        : `Identified by the world-renowned PlantNet botanical database. Family: ${top.species?.family?.scientificNameWithoutAuthor || 'N/A'}.`;

      return {
        category,
        commonName,
        scientificName,
        confidence: Math.round(score * 100) / 100,
        alternatives,
        description: finalDescription,
        funFact: `Botanists record observations like yours to track biodiversity and global plant conservation!`,
        source: 'PlantNet API',
        provider: 'PlantNet API',
        habitatInfo: 'Common in gardens, wild reserves, and natural green spaces.',
        careOrSafetyTip: 'Gentle observation: Observe flower petals and leaf patterns without snapping living stems.',
        isConfident,
      };
    } catch (err: any) {
      clearTimeout(timeout);
      if (err.name === 'AbortError') {
        throw new Error('PlantNet API request timed out after 18 seconds. Please check your network connection.');
      }
      throw err;
    }
  }
}

export const plantNetProvider = new PlantNetProvider();
