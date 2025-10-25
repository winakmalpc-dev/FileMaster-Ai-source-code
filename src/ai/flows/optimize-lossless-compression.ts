'use server';

/**
 * @fileOverview A file optimization AI agent that analyzes images and PDFs for lossless compression opportunities.
 *
 * - optimizeLosslessCompression - A function that handles the file optimization process.
 * - OptimizeLosslessCompressionInput - The input type for the optimizeLosslessCompression function.
 * - OptimizeLosslessCompressionOutput - The return type for the optimizeLosslessCompression function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OptimizeLosslessCompressionInputSchema = z.object({
  fileDataUri: z
    .string()
    .describe(
      "A file (image or PDF), as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type OptimizeLosslessCompressionInput = z.infer<
  typeof OptimizeLosslessCompressionInputSchema
>;

const OptimizeLosslessCompressionOutputSchema = z.object({
  isOptimizable: z
    .boolean()
    .describe(
      'Whether or not the input file can be losslessly optimized further.'
    ),
  optimizationResult: z
    .string()
    .describe(
      'A message describing the optimization results, including the original and optimized file sizes (if applicable), or explaining why the file cannot be further optimized.'
    ),
});
export type OptimizeLosslessCompressionOutput = z.infer<
  typeof OptimizeLosslessCompressionOutputSchema
>;

export async function optimizeLosslessCompression(
  input: OptimizeLosslessCompressionInput
): Promise<OptimizeLosslessCompressionOutput> {
  return optimizeLosslessCompressionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'optimizeLosslessCompressionPrompt',
  input: {schema: OptimizeLosslessCompressionInputSchema},
  output: {schema: OptimizeLosslessCompressionOutputSchema},
  prompt: `You are an AI-powered file optimization expert. You analyze the file provided and
determine if it can be further losslessly compressed without losing any information. Focus on identifying lossless compression techniques for images and PDFs.

If the file can be optimized, provide a message that includes the original file size, potential optimized file size, and techniques that can be used to achieve this.
If the file cannot be optimized, explain why and provide details such as it's already optimally compressed or does not support lossless compression.

Consider the following:

- Image files: Analyze image headers and compression methods to determine if lossless optimization is possible (e.g., PNG optimization, lossless JPEG compression).
- PDF files: Check for uncompressed elements or inefficient compression methods within the PDF structure.

File data URI: {{fileDataUri}}`,
});

const optimizeLosslessCompressionFlow = ai.defineFlow(
  {
    name: 'optimizeLosslessCompressionFlow',
    inputSchema: OptimizeLosslessCompressionInputSchema,
    outputSchema: OptimizeLosslessCompressionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
