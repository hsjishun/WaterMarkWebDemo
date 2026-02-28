'use server';
/**
 * @fileOverview A Genkit flow for embedding a hidden, imperceptible watermark into text.
 *
 * - embedHiddenTextWatermark - A function that embeds a hidden watermark into text.
 * - EmbedHiddenTextWatermarkInput - The input type for the embedHiddenTextWatermark function.
 * - EmbedHiddenTextWatermarkOutput - The return type for the embedHiddenTextWatermark function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EmbedHiddenTextWatermarkInputSchema = z.object({
  originalText: z
    .string()
    .describe('The original text into which a hidden watermark will be embedded.'),
});
export type EmbedHiddenTextWatermarkInput = z.infer<
  typeof EmbedHiddenTextWatermarkInputSchema
>;

const EmbedHiddenTextWatermarkOutputSchema = z.object({
  watermarkedText: z
    .string()
    .describe('The text with an imperceptible, hidden watermark embedded.'),
});
export type EmbedHiddenTextWatermarkOutput = z.infer<
  typeof EmbedHiddenTextWatermarkOutputSchema
>;

export async function embedHiddenTextWatermark(
  input: EmbedHiddenTextWatermarkInput
): Promise<EmbedHiddenTextWatermarkOutput> {
  return embedHiddenTextWatermarkFlow(input);
}

const watermarkPrompt = ai.definePrompt({
  name: 'embedHiddenTextWatermarkPrompt',
  input: {schema: EmbedHiddenTextWatermarkInputSchema},
  output: {schema: EmbedHiddenTextWatermarkOutputSchema},
  prompt: `You are an expert at embedding invisible, imperceptible watermarks into text without altering its visible content.
Your task is to take the provided "Original Text" and subtly inject a hidden watermark into it.
The watermark should consist of inserting a Zero Width Space character (Unicode U+200B) after every fifth word.
It is critical that the visible representation of the text remains absolutely identical to the original. Do not add, remove, or change any visible characters, only insert the invisible Zero Width Space character as instructed.

Original Text:
{{{originalText}}}

Watermarked Text:`,
});

const embedHiddenTextWatermarkFlow = ai.defineFlow(
  {
    name: 'embedHiddenTextWatermarkFlow',
    inputSchema: EmbedHiddenTextWatermarkInputSchema,
    outputSchema: EmbedHiddenTextWatermarkOutputSchema,
  },
  async input => {
    const {output} = await watermarkPrompt(input);
    if (!output) {
      throw new Error('Failed to generate watermarked text.');
    }
    return output;
  }
);
