import { INatureRecognitionProvider, RecognitionOptions } from './types.ts';
import { PlantNetProvider, plantNetProvider } from './plantnet.ts';
import { TensorFlowLiteClassifier, tensorFlowLiteClassifier } from './tflite.ts';
import { GeminiVisionProvider, geminiVisionProvider } from './gemini.ts';
import { inaturalistProvider } from './inaturalist.ts';
import { NatureCategory, NatureRecognitionResult } from '../../types/index.ts';

export interface RouteRequestOptions extends RecognitionOptions {
  providerId?: 'auto' | 'plantnet' | 'tflite' | 'gemini';
}

/**
 * Unified Nature Recognition Router & Species Identification Service
 * - Routes animal observations to Gemini Vision AI with iNaturalist biodiversity enrichment
 * - Routes botanical flora observations to Pl@ntNet API with Gemini secondary AI estimation
 * - Guarantees strictly supported categories: 'plant' | 'flower' | 'animal' (no fruit)
 */
export class NatureRecognitionRouter {
  private providers: Map<string, INatureRecognitionProvider> = new Map();

  constructor() {
    this.providers.set('gemini', geminiVisionProvider);
    this.providers.set('plantnet', plantNetProvider);
    this.providers.set('tflite', tensorFlowLiteClassifier);
  }

  public getAvailableProviders() {
    return [
      {
        id: 'gemini',
        name: 'Gemini Nature AI',
        description: 'Default free-tier AI for wildlife/animal recognition, Q&A, and species explanations',
        isConfigured: geminiVisionProvider.isConfigured(),
        isDefault: true,
      },
      {
        id: 'plantnet',
        name: 'PlantNet API',
        description: 'International research-grade botanical database for plants, flowers, and trees',
        isConfigured: plantNetProvider.isConfigured(),
        isDefault: false,
      },
      {
        id: 'inaturalist',
        name: 'iNaturalist Biodiversity Engine',
        description: 'Supplementary taxonomic, IUCN conservation status, and biodiversity enrichment',
        isConfigured: inaturalistProvider.isEnabled(),
      },
      {
        id: 'tflite',
        name: 'On-Device AI Classifier',
        description: 'Local lightweight backup evaluating benchmark nature flora and fauna',
        isConfigured: tensorFlowLiteClassifier.isConfigured(),
      },
    ];
  }

  public async routeRecognition(
    imageBuffer: Buffer,
    mimeType: string,
    options: RouteRequestOptions = {}
  ): Promise<NatureRecognitionResult> {
    const isDemoMode = process.env.DEMO_MODE === 'true';
    const requestedProvider = options.providerId || 'auto';
    const confidenceThreshold = options.confidenceThreshold ?? 0.45;

    // 1. Image Validation
    if (!imageBuffer || imageBuffer.length < 50) {
      throw new Error("I couldn't analyze that photo. Please try again with a clear photo.");
    }

    if (imageBuffer.length > 15 * 1024 * 1024) {
      throw new Error('Image too large. Please select a photo under 15MB.');
    }

    try {
      // -------------------------------------------------------------
      // PATH A: EXPLICIT ANIMAL HINT OR ANIMAL-FOCUSED WORKFLOW
      // -------------------------------------------------------------
      if (options.categoryHint === 'animal') {
        if (geminiVisionProvider.isConfigured()) {
          try {
            const animalResult = await geminiVisionProvider.identifyAnimal(imageBuffer, mimeType, options);

            // Supplementary iNaturalist biodiversity enrichment
            if (animalResult.scientificName || animalResult.commonName) {
              const query = animalResult.scientificName || animalResult.commonName;
              const taxonData = await inaturalistProvider.getTaxonInfo(query);
              if (taxonData) {
                animalResult.inaturalistData = {
                  taxonId: taxonData.taxonId,
                  observationsCount: taxonData.observationsCount,
                  wikipediaUrl: taxonData.wikipediaUrl,
                  conservationStatus: taxonData.conservationStatus,
                };
                if (taxonData.conservationStatus && (!animalResult.conservationStatus || animalResult.conservationStatus === 'Common Wildlife')) {
                  animalResult.conservationStatus = taxonData.conservationStatus;
                }
              }
            }

            return this.finalizeResult(animalResult, confidenceThreshold);
          } catch (geminiErr: any) {
            console.warn('[NatureRouter] Gemini animal detection failed, activating backup classifier:', geminiErr?.message || geminiErr);
            const isQuota = geminiErr?.isQuotaExhausted || geminiErr?.code === 429;
            const notice = isQuota
              ? 'Gemini free-tier quota reached. Wildlife analyzed using on-device backup classifier.'
              : 'Gemini Vision AI temporarily unavailable. Wildlife analyzed using on-device backup classifier.';

            const tfliteResult = await tensorFlowLiteClassifier.identify(imageBuffer, mimeType, options);
            tfliteResult.providerNotice = notice;
            return this.finalizeResult(tfliteResult, confidenceThreshold);
          }
        }

        // Gemini unconfigured: fallback to on-device classifier
        const tfliteResult = await tensorFlowLiteClassifier.identify(imageBuffer, mimeType, options);
        tfliteResult.providerNotice = 'Gemini API key is not configured in .env. Wildlife specimen identified using on-device classifier.';
        return this.finalizeResult(tfliteResult, confidenceThreshold);
      }

      // -------------------------------------------------------------
      // PATH B: EXPLICIT TFLITE OVERRIDE
      // -------------------------------------------------------------
      if (requestedProvider === 'tflite') {
        const tfliteResult = await tensorFlowLiteClassifier.identify(imageBuffer, mimeType, options);
        return this.finalizeResult(tfliteResult, confidenceThreshold);
      }

      // -------------------------------------------------------------
      // PATH C: EXPLICIT GEMINI FLORA OVERRIDE
      // -------------------------------------------------------------
      if (requestedProvider === 'gemini') {
        if (geminiVisionProvider.isConfigured()) {
          try {
            const geminiResult = await geminiVisionProvider.identifyPlantOrFlower(imageBuffer, mimeType, options);
            await this.enrichWithINaturalist(geminiResult);
            return this.finalizeResult(geminiResult, confidenceThreshold);
          } catch (geminiErr: any) {
            console.warn('[NatureRouter] Gemini Vision flora error, falling back to PlantNet:', geminiErr?.message || geminiErr);
          }
        }
      }

      // -------------------------------------------------------------
      // PATH D: PRIMARY BOTANICAL FLORA PIPELINE (PLANTNET + GEMINI ESTIMATE)
      // -------------------------------------------------------------
      if (plantNetProvider.isConfigured()) {
        try {
          const plantResult = await plantNetProvider.identify(imageBuffer, mimeType, options);

          // If PlantNet yielded an inconclusive or low confidence result, try Gemini as secondary estimate
          if ((!plantResult.isConfident || plantResult.confidence < 0.35) && geminiVisionProvider.isConfigured()) {
            try {
              const geminiEstimate = await geminiVisionProvider.identifyPlantOrFlower(imageBuffer, mimeType, options);
              if (geminiEstimate.isConfident && geminiEstimate.confidence >= 0.5) {
                geminiEstimate.providerNotice = 'PlantNet was inconclusive. Specimen identified via Gemini AI secondary visual estimate.';
                await this.enrichWithINaturalist(geminiEstimate);
                return this.finalizeResult(geminiEstimate, confidenceThreshold);
              }
            } catch {}
          }

          await this.enrichWithINaturalist(plantResult);
          return this.finalizeResult(plantResult, confidenceThreshold);
        } catch (plantErr: any) {
          console.warn('[NatureRouter] PlantNet error, falling back to Gemini Vision AI:', plantErr?.message || plantErr);

          if (geminiVisionProvider.isConfigured()) {
            try {
              const geminiResult = await geminiVisionProvider.identifyPlantOrFlower(imageBuffer, mimeType, options);
              geminiResult.providerNotice = 'Pl@ntNet was temporarily unavailable. Specimen identified using Gemini AI Visual Estimate.';
              await this.enrichWithINaturalist(geminiResult);
              return this.finalizeResult(geminiResult, confidenceThreshold);
            } catch (geminiErr) {
              console.warn('[NatureRouter] Gemini fallback also failed:', geminiErr);
            }
          }

          const tfliteResult = await tensorFlowLiteClassifier.identify(imageBuffer, mimeType, options);
          tfliteResult.providerNotice = 'Pl@ntNet was temporarily unavailable. Specimen identified using On-Device Nature Classifier.';
          return this.finalizeResult(tfliteResult, confidenceThreshold);
        }
      }

      // If PlantNet is not configured, use Gemini
      if (geminiVisionProvider.isConfigured()) {
        try {
          const geminiResult = await geminiVisionProvider.identifyPlantOrFlower(imageBuffer, mimeType, options);
          await this.enrichWithINaturalist(geminiResult);
          return this.finalizeResult(geminiResult, confidenceThreshold);
        } catch (geminiErr) {
          console.warn('[NatureRouter] Gemini direct analysis failed:', geminiErr);
        }
      }

      // Final fallback: on-device classifier
      const rescueResult = await tensorFlowLiteClassifier.identify(imageBuffer, mimeType, options);
      rescueResult.providerNotice = 'Analyzed using On-Device AI Classifier.';
      return this.finalizeResult(rescueResult, confidenceThreshold);
    } catch (err: any) {
      if (isDemoMode) {
        const demoResult = await tensorFlowLiteClassifier.identify(imageBuffer, mimeType, options);
        return this.finalizeResult(demoResult, confidenceThreshold);
      }

      try {
        const rescueResult = await tensorFlowLiteClassifier.identify(imageBuffer, mimeType, options);
        rescueResult.providerNotice = 'Analyzed using On-Device Nature Classifier.';
        return this.finalizeResult(rescueResult, confidenceThreshold);
      } catch {
        throw new Error(err?.message || "I couldn't analyze that photo. Please try again.");
      }
    }
  }

  private async enrichWithINaturalist(result: NatureRecognitionResult): Promise<void> {
    try {
      const query = result.scientificName || result.commonName;
      if (query && query !== 'Unknown' && query !== 'Unknown Species') {
        const taxon = await inaturalistProvider.getTaxonInfo(query);
        if (taxon) {
          result.inaturalistData = {
            taxonId: taxon.taxonId,
            observationsCount: taxon.observationsCount,
            wikipediaUrl: taxon.wikipediaUrl,
            conservationStatus: taxon.conservationStatus,
          };
          if (taxon.conservationStatus && !result.careOrSafetyTip?.includes('Threatened')) {
            result.conservationStatus = taxon.conservationStatus;
          }
        }
      }
    } catch {
      // Non-blocking enrichment
    }
  }

  private finalizeResult(result: NatureRecognitionResult, threshold: number): NatureRecognitionResult {
    // Strictly sanitize category: never return 'fruit'
    let safeCategory: NatureCategory = 'plant';
    if (result.category === 'flower') {
      safeCategory = 'flower';
    } else if (result.category === 'animal') {
      safeCategory = 'animal';
    } else {
      safeCategory = 'plant';
    }

    const isConfident =
      (result.isConfident !== undefined ? result.isConfident : true) &&
      result.confidence >= threshold &&
      !result.isCategoryMismatch;

    const finalDescription = result.isCategoryMismatch
      ? result.description
      : !isConfident
      ? "I'm not confident enough to identify this yet. Try taking a closer, well-lit photo."
      : (result.description || `Identified ${result.commonName} (${safeCategory}).`);

    return {
      category: safeCategory,
      commonName: (isConfident || result.isCategoryMismatch) ? result.commonName : 'Unclear Subject',
      scientificName: isConfident ? result.scientificName : undefined,
      confidence: result.confidence,
      alternatives: result.alternatives || [],
      description: finalDescription,
      source: result.source,
      funFact: isConfident ? result.funFact : undefined,
      habitatInfo: isConfident ? result.habitatInfo : undefined,
      careOrSafetyTip: isConfident ? result.careOrSafetyTip : undefined,
      visualCues: result.visualCues,
      isConfident,
      providerNotice: result.providerNotice,
      taxonomicGroup: result.taxonomicGroup,
      identificationStatus: result.identificationStatus,
      conservationStatus: result.conservationStatus,
      limitations: result.limitations,
      isCategoryMismatch: result.isCategoryMismatch,
      detectedCategory: result.detectedCategory,
      isAIEstimate: result.isAIEstimate,
      provider: result.provider,
      inaturalistData: result.inaturalistData,
    };
  }
}

export const natureRecognitionRouter = new NatureRecognitionRouter();
