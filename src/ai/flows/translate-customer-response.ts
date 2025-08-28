'use server';

/**
 * @fileOverview This file defines a Genkit flow for translating customer service responses into multiple languages,
 * adapting to cultural nuances.
 *
 * - translateCustomerResponse - A function that handles the translation process.
 * - TranslateCustomerResponseInput - The input type for the translateCustomerResponse function.
 * - TranslateCustomerResponseOutput - The return type for the translateCustomerResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TranslateCustomerResponseInputSchema = z.object({
  text: z.string().describe('The text to translate.'),
  targetLanguage: z.string().describe('The target language code (e.g., es-ES, fr-FR).'),
});
export type TranslateCustomerResponseInput = z.infer<typeof TranslateCustomerResponseInputSchema>;

const TranslateCustomerResponseOutputSchema = z.object({
  translatedText: z.string().describe('The translated text in the target language.'),
  translationConfidence: z.number().optional().describe('Confidence score of the translation (if available from the translation API).'),
  culturalAdaptations: z.array(z.string()).optional().describe('List of cultural adaptations applied during translation.'),
});
export type TranslateCustomerResponseOutput = z.infer<typeof TranslateCustomerResponseOutputSchema>;

export async function translateCustomerResponse(input: TranslateCustomerResponseInput): Promise<TranslateCustomerResponseOutput> {
  return translateCustomerResponseFlow(input);
}

const translatePrompt = ai.definePrompt({
  name: 'translateCustomerResponsePrompt',
  input: {schema: TranslateCustomerResponseInputSchema},
  output: {schema: TranslateCustomerResponseOutputSchema},
  prompt: `Translate the following text into {{targetLanguage}}:

{{text}}

Consider cultural nuances and adapt the tone accordingly.  Return the translated text. If the translation service provides a confidence score, include that as well. List any cultural adaptations that you make.`,config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const translateCustomerResponseFlow = ai.defineFlow(
  {
    name: 'translateCustomerResponseFlow',
    inputSchema: TranslateCustomerResponseInputSchema,
    outputSchema: TranslateCustomerResponseOutputSchema,
  },
  async input => {
    const {output} = await translatePrompt(input);
    return output!;
  }
);
