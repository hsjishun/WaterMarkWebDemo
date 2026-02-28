'use server';
/**
 * @fileOverview A Genkit flow for detecting hidden text watermarks.
 *
 * - detectWatermark - A function that detects hidden watermarks in text.
 * - DetectWatermarkInput - The input type for the detectWatermark function.
 * - DetectWatermarkOutput - The return type for the detectWatermark function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectWatermarkInputSchema = z.object({
  text: z.string().describe('The text to analyze for hidden watermarks.'),
});
export type DetectWatermarkInput = z.infer<typeof DetectWatermarkInputSchema>;

const DetectWatermarkOutputSchema = z.object({
  isWatermarked: z.boolean().describe('Whether a hidden watermark was detected.'),
  confidenceScore: z.number().min(0).max(100).describe('The confidence score or AI rate (0-100).'),
  message: z.string().describe('A detailed message about the detection results.'),
});
export type DetectWatermarkOutput = z.infer<typeof DetectWatermarkOutputSchema>;

export async function detectWatermark(
  input: DetectWatermarkInput
): Promise<DetectWatermarkOutput> {
  return detectWatermarkFlow(input);
}

const detectionPrompt = ai.definePrompt({
  name: 'detectWatermarkPrompt',
  input: {schema: DetectWatermarkInputSchema},
  output: {schema: DetectWatermarkOutputSchema},
  prompt: `You are a forensic text analyst specializing in detecting invisible digital watermarks.
Your task is to analyze the provided "Analyzed Text" for hidden markers, specifically Zero Width Space characters (Unicode U+200B).

The standard AquaMark pattern involves inserting a Zero Width Space after every fifth word. 

Analyze the text carefully. If you find these invisible characters, calculate the "AI Rate" (confidence score) based on how closely they match the expected pattern.

Analyzed Text:
{{{text}}}

Provide the results in the specified JSON format.`,
});

const detectWatermarkFlow = ai.defineFlow(
  {
    name: 'detectWatermarkFlow',
    inputSchema: DetectWatermarkInputSchema,
    outputSchema: DetectWatermarkOutputSchema,
  },
  async input => {
    const {output} = await detectionPrompt(input);
    if (!output) {
      throw new Error('Failed to analyze the text for watermarks.');
    }
    return output;
  }
);
