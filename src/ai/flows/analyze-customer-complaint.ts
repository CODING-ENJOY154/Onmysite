'use server';
/**
 * @fileOverview Analyzes customer complaints to determine intent, sentiment, urgency, and issue type.
 *
 * - analyzeCustomerComplaint - A function that handles the complaint analysis process.
 * - AnalyzeCustomerComplaintInput - The input type for the analyzeCustomerComplaint function.
 * - AnalyzeCustomerComplaintOutput - The return type for the analyzeCustomerComplaint function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeCustomerComplaintInputSchema = z.object({
  complaintText: z.string().describe('The text of the customer complaint.'),
});
export type AnalyzeCustomerComplaintInput = z.infer<typeof AnalyzeCustomerComplaintInputSchema>;

const AnalyzeCustomerComplaintOutputSchema = z.object({
  sentiment: z.object({
    polarity: z.number().describe('Sentiment polarity score between -1 and 1.'),
    emotion: z.string().describe('The identified emotion (e.g., frustrated, angry, sad).'),
    urgencyLevel: z.string().describe('The level of urgency (e.g., low, medium, high).'),
    escalationRisk: z.number().describe('The risk of escalation (0 to 1).'),
  }).describe('Sentiment analysis results.'),
  issueClassification: z.object({
    primaryCategory: z.string().describe('The primary category of the issue.'),
    secondaryCategories: z.array(z.string()).describe('Secondary categories related to the issue.'),
    confidenceScores: z.array(z.number()).describe('Confidence scores for each category.'),
  }).describe('Issue classification results.'),
  entitiesExtracted: z.object({
    orderId: z.string().nullable().describe('The order ID, if present.'),
    productMentions: z.array(z.string()).describe('Products mentioned in the complaint.'),
    sentimentTriggers: z.array(z.string()).describe('Words or phrases that trigger negative sentiment.'),
  }).describe('Extracted entities from the complaint.'),
  languageDetected: z.string().describe('Language of the complaint text'),
});
export type AnalyzeCustomerComplaintOutput = z.infer<typeof AnalyzeCustomerComplaintOutputSchema>;

export async function analyzeCustomerComplaint(input: AnalyzeCustomerComplaintInput): Promise<AnalyzeCustomerComplaintOutput> {
  return analyzeCustomerComplaintFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeCustomerComplaintPrompt',
  input: {schema: AnalyzeCustomerComplaintInputSchema},
  output: {schema: AnalyzeCustomerComplaintOutputSchema},
  prompt: `You are an AI expert in customer service. Analyze the customer complaint text to determine the sentiment, urgency, issue type and extract key entities.

  Complaint Text: {{{complaintText}}}

  Output the results in JSON format.
  `,
});

const analyzeCustomerComplaintFlow = ai.defineFlow(
  {
    name: 'analyzeCustomerComplaintFlow',
    inputSchema: AnalyzeCustomerComplaintInputSchema,
    outputSchema: AnalyzeCustomerComplaintOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
