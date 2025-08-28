'use server';

/**
 * @fileOverview An AI agent for generating customer service responses in multiple tones.
 *
 * - generateCustomerResponse - A function that generates customer service responses.
 * - GenerateCustomerResponseInput - The input type for the generateCustomerResponse function.
 * - GenerateCustomerResponseOutput - The return type for the generateCustomerResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCustomerResponseInputSchema = z.object({
  complaintText: z.string().describe('The customer complaint text.'),
  tone: z.enum(['formal', 'casual', 'empathetic']).describe('The desired tone of the response.'),
  language: z.string().describe('The language to generate the response in (e.g., en-US, es-ES, fr-FR).'),
  customerName: z.string().optional().describe('The name of the customer (optional).'),
  productName: z.string().optional().describe('The name of the product the customer is referring to (optional).'),
  resolutionContext: z.string().optional().describe('Information about prior resolutions or relevant context.')
});
export type GenerateCustomerResponseInput = z.infer<typeof GenerateCustomerResponseInputSchema>;

const GenerateCustomerResponseOutputSchema = z.object({
  responseText: z.string().describe('The generated customer service response text.'),
});
export type GenerateCustomerResponseOutput = z.infer<typeof GenerateCustomerResponseOutputSchema>;

export async function generateCustomerResponse(input: GenerateCustomerResponseInput): Promise<GenerateCustomerResponseOutput> {
  return generateCustomerResponseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCustomerResponsePrompt',
  input: {schema: GenerateCustomerResponseInputSchema},
  output: {schema: GenerateCustomerResponseOutputSchema},
  prompt: `You are a customer service expert. Generate a response to the following customer complaint in the specified tone and language.

Complaint: {{{complaintText}}}

Tone: {{{tone}}}

Language: {{{language}}}

{{#if customerName}}
Customer Name: {{{customerName}}}
{{/if}}

{{#if productName}}
Product Name: {{{productName}}}
{{/if}}

{{#if resolutionContext}}
Prior Resolution Context: {{{resolutionContext}}}
{{/if}}

Response:`, // Make sure to include Response:
});

const generateCustomerResponseFlow = ai.defineFlow(
  {
    name: 'generateCustomerResponseFlow',
    inputSchema: GenerateCustomerResponseInputSchema,
    outputSchema: GenerateCustomerResponseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
