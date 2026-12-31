import { NatureCategory, NatureRecognitionResult } from '../../types/index.ts';

export interface RecognitionOptions {
  categoryHint?: NatureCategory | 'auto';
  organ?: 'flower' | 'leaf' | 'bark' | 'auto';
  confidenceThreshold?: number;
}

export interface INatureRecognitionProvider {
  name: string;
  id: string;
  supportedCategories: NatureCategory[];
  isConfigured(): boolean;
  identify(
    imageBuffer: Buffer,
    mimeType: string,
    options?: RecognitionOptions
  ): Promise<NatureRecognitionResult>;
}
