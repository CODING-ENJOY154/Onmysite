'use server';

import { analyzeCustomerComplaint, AnalyzeCustomerComplaintOutput } from '@/ai/flows/analyze-customer-complaint';
import { generateCustomerResponse, GenerateCustomerResponseOutput } from '@/ai/flows/generate-customer-response';
import { translateCustomerResponse, TranslateCustomerResponseOutput } from '@/ai/flows/translate-customer-response';

export interface ToneResponse {
  formal: GenerateCustomerResponseOutput;
  casual: GenerateCustomerResponseOutput;
  empathetic: GenerateCustomerResponseOutput;
}

export async function handleComplaint(complaintText: string): Promise<{
  analysis?: AnalyzeCustomerComplaintOutput,
  responses?: ToneResponse,
  error?: string
}> {
  try {
    const analysis = await analyzeCustomerComplaint({ complaintText });

    const [formal, casual, empathetic] = await Promise.all([
      generateCustomerResponse({
        complaintText,
        tone: 'formal',
        language: analysis.languageDetected,
        productName: analysis.entitiesExtracted.productMentions[0] ?? undefined,
      }),
      generateCustomerResponse({
        complaintText,
        tone: 'casual',
        language: analysis.languageDetected,
        productName: analysis.entitiesExtracted.productMentions[0] ?? undefined,
      }),
      generateCustomerResponse({
        complaintText,
        tone: 'empathetic',
        language: analysis.languageDetected,
        productName: analysis.entitiesExtracted.productMentions[0] ?? undefined,
      }),
    ]);
    
    const responses: ToneResponse = {
      formal,
      casual,
      empathetic
    };

    return { analysis, responses };
  } catch (error: any) {
    console.error("Error handling complaint:", error);
    return { error: error.message || 'Failed to process complaint.' };
  }
}

export async function handleTranslation(text: string, targetLanguage: string): Promise<{
  translation?: TranslateCustomerResponseOutput,
  error?: string
}> {
  try {
    const translation = await translateCustomerResponse({ text, targetLanguage });
    return { translation };
  } catch (error: any) {
    console.error("Error handling translation:", error);
    return { error: error.message || 'Failed to translate text.' };
  }
}
