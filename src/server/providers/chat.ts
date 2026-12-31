import { geminiVisionProvider } from './gemini.ts';
import { NatureCategory } from '../../types/index.ts';

export interface ChatRequestPayload {
  question: string;
  speciesContext?: {
    commonName?: string;
    scientificName?: string;
    category?: NatureCategory;
    funFact?: string;
    habitatInfo?: string;
    confidence?: number;
    visualCues?: any[];
  };
}

export interface ChatResponsePayload {
  reply: string;
  dandyMood: 'happy' | 'speaking' | 'safety' | 'thinking';
  isFromGemini: boolean;
  quotaExhausted?: boolean;
}

export class AIChatService {
  /**
   * Routes all conversational nature questions through Gemini as the default provider.
   */
  public async askDandy(payload: ChatRequestPayload): Promise<ChatResponsePayload> {
    const { question, speciesContext } = payload;
    if (!question || typeof question !== 'string') {
      throw new Error('Question is required for AI chat.');
    }

    const response = await geminiVisionProvider.chat(question, speciesContext);
    return {
      reply: response.reply,
      dandyMood: response.dandyMood as any,
      isFromGemini: response.isFromGemini,
      quotaExhausted: response.quotaExhausted,
    };
  }

  /**
   * Generates a child-friendly explanation for an identified species.
   */
  public async explainSpecies(
    speciesName: string,
    category: NatureCategory,
    context?: any
  ): Promise<string> {
    return geminiVisionProvider.explainSpecies(speciesName, category, context);
  }
}

export const aiChatService = new AIChatService();
