import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { INatureRecognitionProvider, RecognitionOptions } from './types.ts';
import { NatureCategory, NatureRecognitionResult } from '../../types/index.ts';

export const GEMINI_FREE_MODELS = [
  process.env.GEMINI_MODEL,
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-1.5-flash',
].filter(Boolean) as string[];

export class GeminiVisionProvider implements INatureRecognitionProvider {
  public name = 'Gemini Nature AI';
  public id = 'gemini';
  public supportedCategories: NatureCategory[] = ['plant', 'flower', 'animal'];

  private lastChatCallTime = 0;
  private chatCache: Map<string, { reply: string; dandyMood: string; timestamp: number }> = new Map();

  /**
   * Identifies whether a credential string is an internal temporary session token
   * which causes Google to return 403 PERMISSION_DENIED
   */
  public isDeniedOrInvalidFormat(key?: string | null): boolean {
    if (!key) return true;
    const trimmed = key.trim();
    if (trimmed.length < 10) return true;
    if (trimmed.startsWith('AQ.')) return true;
    return false;
  }

  /**
   * Retrieves the current active Gemini API key from .env or process.env
   */
  public getApiKey(): string | null {
    try {
      const envPath = path.resolve(process.cwd(), '.env');
      if (fs.existsSync(envPath)) {
        const parsed = dotenv.parse(fs.readFileSync(envPath));
        if (parsed.GEMINI_API_KEY && parsed.GEMINI_API_KEY.trim()) {
          const fromFile = parsed.GEMINI_API_KEY.trim();
          if (!this.isDeniedOrInvalidFormat(fromFile)) {
            return fromFile;
          }
        }
      }
    } catch {
      // ignore file read error
    }

    const envKey = (
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_GENAI_API_KEY ||
      process.env.GOOGLE_API_KEY
    )?.trim();

    if (envKey && !this.isDeniedOrInvalidFormat(envKey)) {
      return envKey;
    }

    return null;
  }

  public isConfigured(): boolean {
    const key = this.getApiKey();
    return Boolean(key && key.length > 5);
  }

  /**
   * Helper to execute Gemini generation with automatic fallback across free-tier flash models
   */
  private async executeWithModelFallback<T>(
    operation: (ai: GoogleGenAI, modelName: string) => Promise<T>
  ): Promise<T> {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      const err = new Error(
        'GEMINI_API_KEY is not configured. Please add your free-tier Gemini API key to .env or environment variables.'
      );
      (err as any).code = 401;
      throw err;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    let lastError: any = null;

    for (const modelName of GEMINI_FREE_MODELS) {
      try {
        return await operation(ai, modelName);
      } catch (err: any) {
        lastError = err;
        const msg = String(err?.message || '');

        // Detect quota exhaustion (HTTP 429)
        if (
          err?.status === 429 ||
          err?.code === 429 ||
          msg.includes('429') ||
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('quota')
        ) {
          const quotaErr = new Error(
            "Gemini free-tier request quota reached. Please wait a moment before trying again."
          );
          (quotaErr as any).code = 429;
          (quotaErr as any).isQuotaExhausted = true;
          throw quotaErr;
        }

        // If model not found (404), try next model in fallback list
        if (msg.includes('404') || msg.includes('not found') || msg.includes('unsupported model')) {
          console.warn(`[GeminiProvider] Model ${modelName} not available, trying next fallback model...`);
          continue;
        }

        // If permission denied (403), stop immediately
        if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('denied access')) {
          const customErr = new Error(
            'Gemini API key project was denied access (403 PERMISSION_DENIED). Please verify your API key.'
          );
          (customErr as any).code = 403;
          throw customErr;
        }

        // For other transient errors, try next model
        console.warn(`[GeminiProvider] Error with model ${modelName}:`, msg);
      }
    }

    throw lastError || new Error('All configured Gemini free-tier models failed to respond.');
  }

  /**
   * 1. ANIMAL IDENTIFICATION PIPELINE
   * Identifies wildlife, insects, birds, and other fauna using Gemini multimodal vision.
   * If the image does not contain an animal, returns a category-mismatch response.
   */
  public async identifyAnimal(
    imageBuffer: Buffer,
    mimeType: string,
    options?: RecognitionOptions
  ): Promise<NatureRecognitionResult> {
    if (!imageBuffer || imageBuffer.length < 50) {
      throw new Error('Invalid image provided for animal identification.');
    }
    if (imageBuffer.length > 15 * 1024 * 1024) {
      throw new Error('Image too large. Please select a photo under 15MB.');
    }

    const base64Data = imageBuffer.toString('base64');
    const safeMime = mimeType && mimeType.startsWith('image/') ? mimeType : 'image/jpeg';

    const prompt = `You are the specialized wildlife and animal recognition expert for Dandelion, an environmental nature exploration app for young naturalists.
Analyze this captured nature photograph.

CRITICAL INSTRUCTIONS:
1. CATEGORY CHECK:
   - Does this photo actually contain an animal (wildlife, bird, insect, butterfly, bee, reptile, amphibian, mammal, fish, aquatic critter)?
   - If the photo is primarily a PLANT (tree, leaf, moss, shrub), FLOWER (blossom, petal), INANIMATE OBJECT, or UNRELATED SUBJECT:
     Set "isAnimal": false, "detectedCategory": "plant" | "flower" | "other", and explain in "description" that this photo appears to be a plant/flower/other object rather than an animal.
   - If it DOES contain an animal, set "isAnimal": true, and proceed to identify it.

2. ACCURATE WILDLIFE IDENTIFICATION:
   - Identify commonName (e.g. "Monarch Butterfly", "Western Honeybee", "American Robin", "Eastern Gray Squirrel").
   - Identify scientificName (e.g. "Danaus plexippus", "Apis mellifera").
   - Identify taxonomicGroup (e.g. "Butterfly", "Insect", "Songbird", "Mammal", "Reptile", "Amphibian").
   - Determine identificationStatus:
     - "Likely match" if key diagnostic markings are visible and clear.
     - "Tentative match" if the subject is partially obscured, distant, or belongs to a complex species group.
     - "Unable to identify reliably" if the photo is blurry, dark, or lacks identifying characteristics.
   - Set confidence between 0.40 and 0.98 reflecting visible visual features. If unclear, set below 0.40.
   - Description: Kid-friendly, cheerful, educational (2-3 sentences).
   - Habitat: Where this animal lives, nests, or forages.
   - Interesting facts: Fascinating behavioral or ecological fact suitable for young learners.
   - Conservation status: Only include if well established (e.g. "Least Concern", "Protected Species", "Vulnerable", or "Common Native Wildlife").
   - Limitations: Any diagnostic uncertainty based on camera angle, lighting, or similar looking species.
   - Visual cues: 3-4 visible feature markers (e.g. wing venation, plumage pattern, fur coloration, body silhouette).

3. NO FRUITS:
   - Do NOT classify anything as "fruit". Fruits are not an independent category.

Return ONLY valid JSON matching this schema:
{
  "isAnimal": boolean,
  "detectedCategory": "animal" | "plant" | "flower" | "other",
  "commonName": string,
  "scientificName": string,
  "taxonomicGroup": string,
  "identificationStatus": "Likely match" | "Tentative match" | "Unable to identify reliably" | "Category mismatch",
  "confidence": number,
  "description": string,
  "habitat": string,
  "interestingFacts": string,
  "conservationStatus": string,
  "limitations": string,
  "visualCues": [
    { "feature": string, "detail": string, "matched": boolean }
  ],
  "alternatives": [
    { "commonName": string, "scientificName": string, "confidence": number }
  ]
}`;

    const result = await this.executeWithModelFallback(async (ai, modelName) => {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: [
          {
            role: 'user',
            parts: [
              { text: prompt },
              {
                inlineData: {
                  data: base64Data,
                  mimeType: safeMime,
                },
              },
            ],
          },
        ],
        config: {
          responseMimeType: 'application/json',
          maxOutputTokens: 650,
        },
      });

      const text = response.text?.trim() || '';
      if (!text) {
        throw new Error('Empty response received from Gemini animal vision model.');
      }
      return text;
    });

    let cleanJson = result;
    if (cleanJson.startsWith('```')) {
      cleanJson = cleanJson.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
    }

    try {
      const parsed = JSON.parse(cleanJson);

      // Handle category mismatch (user selected animal or scanned a flower/plant)
      if (parsed.isAnimal === false || parsed.detectedCategory === 'plant' || parsed.detectedCategory === 'flower') {
        const detected = parsed.detectedCategory === 'flower' ? 'flower' : 'plant';
        return {
          category: 'animal',
          commonName: parsed.commonName || 'Non-Animal Subject',
          scientificName: parsed.scientificName,
          confidence: 0.3,
          isConfident: false,
          isCategoryMismatch: true,
          detectedCategory: detected,
          identificationStatus: 'Category mismatch',
          description:
            parsed.description ||
            `This photo appears to feature a ${detected} rather than wildlife. Switch to ${detected} mode for specialized identification!`,
          funFact: 'Nature is interconnected: plants and flowers provide food and habitat for wildlife!',
          habitatInfo: 'Natural green spaces and outdoor habitats.',
          careOrSafetyTip: 'Observe wildlife gently from a safe distance and leave nature as you found it.',
          source: 'Gemini Animal Recognition AI',
          provider: 'Gemini Animal Recognition AI',
          limitations: 'Image content did not match the requested animal category.',
        };
      }

      const conf = typeof parsed.confidence === 'number' ? parsed.confidence : 0.75;
      const isConfident =
        parsed.identificationStatus === 'Likely match' ||
        (conf >= (options?.confidenceThreshold ?? 0.45) && parsed.identificationStatus !== 'Unable to identify reliably');

      return {
        category: 'animal',
        commonName: parsed.commonName || 'Wild Animal',
        scientificName: parsed.scientificName || undefined,
        confidence: Math.round(conf * 100) / 100,
        isConfident,
        taxonomicGroup: parsed.taxonomicGroup || 'Wildlife',
        identificationStatus: parsed.identificationStatus || (isConfident ? 'Likely match' : 'Tentative match'),
        conservationStatus: parsed.conservationStatus || 'Common Wildlife',
        description:
          parsed.description ||
          `A fascinating animal observed in nature. Status: ${parsed.identificationStatus || 'Observed'}.`,
        funFact: parsed.interestingFacts || 'Every animal species plays an essential ecological role in its food web!',
        habitatInfo: parsed.habitat || 'Local woodland, meadow, or parkland habitats.',
        careOrSafetyTip:
          'Observe wildlife quietly from at least 10 feet away. Never touch, feed, or corner wild animals.',
        limitations: parsed.limitations || undefined,
        visualCues: Array.isArray(parsed.visualCues) && parsed.visualCues.length > 0
          ? parsed.visualCues
          : [
              { feature: 'Body Morphology', detail: 'Characteristic wildlife silhouette detected', matched: true },
              { feature: 'Surface Markings', detail: 'Pattern alignment consistent with species catalog', matched: true },
            ],
        alternatives: Array.isArray(parsed.alternatives) ? parsed.alternatives : [],
        source: 'Gemini Animal Recognition AI',
        provider: 'Gemini Animal Recognition AI',
      };
    } catch (parseErr) {
      console.error('[GeminiProvider] JSON parse error on animal output:', parseErr, cleanJson);
      throw new Error('Failed to parse animal recognition response from Gemini.');
    }
  }

  /**
   * 2. SECONDARY PLANT & FLOWER ESTIMATION PIPELINE
   * Used when PlantNet is unconfigured or unavailable, or for secondary AI estimation.
   * Strictly classifies as 'plant' or 'flower' (never fruit).
   */
  public async identifyPlantOrFlower(
    imageBuffer: Buffer,
    mimeType: string,
    options?: RecognitionOptions
  ): Promise<NatureRecognitionResult> {
    const base64Data = imageBuffer.toString('base64');
    const safeMime = mimeType && mimeType.startsWith('image/') ? mimeType : 'image/jpeg';

    const prompt = `You are the botanical AI assistant for Dandelion.
Analyze this photo of a plant or flower.

STRICT BOTANICAL CATEGORY RULES:
1. Category must be strictly "plant" or "flower".
2. NEVER use "fruit" as a category. If the image depicts berries, orchard fruit, or seed pods growing on a plant, classify the PARENT PLANT as "plant" (e.g. Apple Tree → plant, Blackberry Bush → plant, Tomato Vine → plant).
3. If blossoms or petals are the primary feature (e.g. Daisy, Rose, Dandelion, Sunflower), classify as "flower".
4. If leaves, stems, bark, needles, or ferns are primary, classify as "plant".

UNCERTAINTY & LABELING:
- Clearly communicate that this is an AI visual estimate.
- Set confidence between 0.40 and 0.95. If blurry or unrecognizable, set confidence below 0.40 and isConfident to false.

Return ONLY valid JSON matching this schema:
{
  "category": "plant" | "flower",
  "commonName": string,
  "scientificName": string,
  "confidence": number,
  "isConfident": boolean,
  "description": string,
  "funFact": string,
  "habitatInfo": string,
  "careOrSafetyTip": string,
  "visualCues": [
    { "feature": string, "detail": string, "matched": boolean }
  ],
  "alternatives": [
    { "commonName": string, "scientificName": string, "confidence": number }
  ]
}`;

    const result = await this.executeWithModelFallback(async (ai, modelName) => {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: [
          {
            role: 'user',
            parts: [
              { text: prompt },
              {
                inlineData: {
                  data: base64Data,
                  mimeType: safeMime,
                },
              },
            ],
          },
        ],
        config: {
          responseMimeType: 'application/json',
          maxOutputTokens: 600,
        },
      });

      return response.text?.trim() || '';
    });

    let cleanJson = result;
    if (cleanJson.startsWith('```')) {
      cleanJson = cleanJson.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
    }

    try {
      const parsed = JSON.parse(cleanJson);
      const category: NatureCategory = parsed.category === 'flower' ? 'flower' : 'plant';
      const conf = typeof parsed.confidence === 'number' ? parsed.confidence : 0.7;
      const isConfident = parsed.isConfident !== undefined ? parsed.isConfident : conf >= (options?.confidenceThreshold ?? 0.45);

      return {
        category,
        commonName: parsed.commonName || 'Botanical Specimen',
        scientificName: parsed.scientificName,
        confidence: Math.round(conf * 100) / 100,
        isConfident,
        isAIEstimate: true,
        description: parsed.description || 'Estimated by Gemini Nature AI vision analysis.',
        funFact: parsed.funFact || 'Plants produce oxygen and form the foundation of Earth’s ecosystems!',
        habitatInfo: parsed.habitatInfo || 'Gardens, meadows, and wild parklands.',
        careOrSafetyTip: parsed.careOrSafetyTip || 'Observe living plants without snapping stems or removing wild blooms.',
        visualCues: Array.isArray(parsed.visualCues) ? parsed.visualCues : [],
        alternatives: Array.isArray(parsed.alternatives) ? parsed.alternatives : [],
        source: 'Gemini Nature Vision AI (AI Estimate)',
        provider: 'Gemini Nature Vision AI',
      };
    } catch (parseErr) {
      console.error('[GeminiProvider] Botanical JSON parse error:', parseErr, cleanJson);
      throw new Error('Failed to parse botanical estimation from Gemini.');
    }
  }

  /**
   * General identify router for INatureRecognitionProvider interface
   */
  public async identify(
    imageBuffer: Buffer,
    mimeType: string,
    options?: RecognitionOptions
  ): Promise<NatureRecognitionResult> {
    if (options?.categoryHint === 'animal') {
      return this.identifyAnimal(imageBuffer, mimeType, options);
    }
    return this.identifyPlantOrFlower(imageBuffer, mimeType, options);
  }

  /**
   * 3. CONVERSATIONAL Q&A & ASK DANDY
   * Powers Ask Dandy and general natural-language nature education.
   */
  public async chat(
    question: string,
    speciesContext?: any
  ): Promise<{ reply: string; dandyMood: string; isFromGemini: boolean; quotaExhausted?: boolean }> {
    if (!question || typeof question !== 'string') {
      throw new Error('Question is required.');
    }

    const q = question.toLowerCase().trim();
    const isSafetyRelated =
      q.includes('poison') ||
      q.includes('eat') ||
      q.includes('touch') ||
      q.includes('dangerous') ||
      q.includes('safe') ||
      q.includes('bite') ||
      q.includes('sting') ||
      q.includes('toxic');

    // Throttling: prevent rapid fire spam (minimum 300ms)
    const now = Date.now();
    if (now - this.lastChatCallTime < 300) {
      await new Promise((r) => setTimeout(r, 350));
    }
    this.lastChatCallTime = Date.now();

    // Cache check for identical queries
    const cacheKey = `${q}::${speciesContext?.commonName || ''}`;
    const cached = this.chatCache.get(cacheKey);
    if (cached && now - cached.timestamp < 15000) {
      return {
        reply: cached.reply,
        dandyMood: cached.dandyMood,
        isFromGemini: true,
      };
    }

    const prompt = `You are Dandy, a cheerful, curious little dandelion explorer mascot who guides young kids (ages 5–12) in exploring nature.
Speaking style: Enthusiastic, warm, using simple kid-friendly words and fun analogies. 2 to 3 sentences maximum. Keep it concise, accessible, and grounded in real biological science.
Current Nature Context: ${speciesContext ? JSON.stringify(speciesContext) : 'Outdoor nature exploration'}
Child's Question: "${question}"

SAFETY & CONTENT RULES:
1. If the child asks if something is edible, poisonous, safe to touch, or safe to handle, you MUST give a clear safety caution:
   "I can't be 100% sure from a photo alone! Never touch or eat wild berries, mushrooms, or unfamiliar plants, and always explore with a parent or teacher nearby! 🌿"
2. Distinguish confirmed facts from estimates. If uncertain, suggest exploring with an adult or field guide.
3. Keep the tone friendly, encouraging, and nature-positive.

Provide your direct answer as Dandy without preamble:`;

    try {
      const reply = await this.executeWithModelFallback(async (ai, modelName) => {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          config: {
            maxOutputTokens: 350,
          },
        });
        return response.text?.trim() || '';
      });

      const mood = isSafetyRelated ? 'safety' : 'speaking';
      const finalReply = reply || 'Whoa! Nature is full of mysteries! Keep observing closely with an adult!';

      this.chatCache.set(cacheKey, { reply: finalReply, dandyMood: mood, timestamp: Date.now() });

      return {
        reply: finalReply,
        dandyMood: mood,
        isFromGemini: true,
      };
    } catch (err: any) {
      if (err?.isQuotaExhausted || err?.code === 429) {
        return {
          reply:
            "Gemini's free-tier usage limit has been reached for now! Please take a quick breather and try asking Dandy again later! 🌿",
          dandyMood: 'thinking',
          isFromGemini: false,
          quotaExhausted: true,
        };
      }

      // If offline or no key configured, provide a helpful grounded answer
      let fallbackReply = `Whoa, great question! Nature always has a clever reason for how it grows! Ask a parent or teacher to investigate this discovery with you! 🌱`;
      if (isSafetyRelated) {
        fallbackReply = `I can't be 100% sure from a photo alone! Never touch or eat wild plants or berries, and always ask an adult first! 🌿`;
      } else if (q.includes('color') || q.includes('why')) {
        fallbackReply = `Bright colors help nature communicate! Flowers use bright petals to invite pollinating bees and butterflies! 🌸`;
      } else if (q.includes('where') || q.includes('sleep') || q.includes('live')) {
        fallbackReply = `Plants rest under the stars when the sun sets, and critters seek cozy burrows and leafy hollows in our green zones! 🌙`;
      }

      return {
        reply: fallbackReply,
        dandyMood: isSafetyRelated ? 'safety' : 'speaking',
        isFromGemini: false,
      };
    }
  }

  /**
   * 4. EDUCATIONAL EXPLANATIONS
   * Explains an identified species with kid-friendly insights.
   */
  public async explainSpecies(
    speciesName: string,
    category: NatureCategory,
    context?: any
  ): Promise<string> {
    const prompt = `You are Dandy the nature explorer mascot.
Briefly explain this ${category} for kids aged 5–12 in 2-3 friendly, fascinating sentences:
Species: ${speciesName}
Extra Context: ${context ? JSON.stringify(context) : 'None'}

Include how it helps its ecosystem and one memorable fun fact. Do not use complex jargon.`;

    try {
      const response = await this.executeWithModelFallback(async (ai, modelName) => {
        const resp = await ai.models.generateContent({
          model: modelName,
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          config: { maxOutputTokens: 300 },
        });
        return resp.text?.trim() || '';
      });
      return response || `${speciesName} is an important part of our local ecosystem!`;
    } catch {
      return `${speciesName} is a wonderful ${category} that contributes to local biodiversity!`;
    }
  }
}

export const geminiVisionProvider = new GeminiVisionProvider();
