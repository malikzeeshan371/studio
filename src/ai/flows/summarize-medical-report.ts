'use server';
/**
 * @fileOverview Summarizes a medical report using the Gemini API.
 *
 * - summarizeMedicalReport - A function that takes medical report text and returns a structured summary.
 * - SummarizeMedicalReportInput - The input type for the summarizeMedicalReport function.
 * - SummarizeMedicalReportOutput - The return type for the summarizeMedicalReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeMedicalReportInputSchema = z.object({
  originalReportText: z
    .string()
    .describe('The raw text of the medical report to summarize.'),
});
export type SummarizeMedicalReportInput = z.infer<typeof SummarizeMedicalReportInputSchema>;

const SummarizeMedicalReportOutputSchema = z.object({
  summaryParagraph: z
    .string()
    .describe("A 2-3 sentence summary of the patient's condition."),
  testResultsTable: z.array(
    z.object({
      testName: z.string(),
      result: z.string(),
      referenceRange: z.string(),
      notes: z.string().optional(),
    })
  ).describe('Array of key test results (e.g., Hemoglobin, Blood Sugar).'),
  previousReportsTable: z.array(
    z.object({
      date: z.string(),
      finding: z.string(),
      source: z.string(),
    })
  ).describe('Array of key findings from previous reports/visits.'),
});
export type SummarizeMedicalReportOutput = z.infer<typeof SummarizeMedicalReportOutputSchema>;

export async function summarizeMedicalReport(
  input: SummarizeMedicalReportInput
): Promise<SummarizeMedicalReportOutput> {
  return summarizeMedicalReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeMedicalReportPrompt',
  input: {schema: SummarizeMedicalReportInputSchema},
  output: {schema: SummarizeMedicalReportOutputSchema},
  prompt: `You are a professional medical summarization AI. Your task is to analyze the provided raw medical report text and extract the key information into a highly structured JSON format. Provide a single, concise summary paragraph of the patient's current condition and medical history. Then, structure the detailed findings into two arrays of objects: one for current test results, and one for relevant previous medical history.

Raw Medical Report Text: {{{originalReportText}}}`,
  // Target JSON Schema (to be hardcoded in the generationConfig):
  config: {
    responseMimeType: 'application/json',
  },
});

const summarizeMedicalReportFlow = ai.defineFlow(
  {
    name: 'summarizeMedicalReportFlow',
    inputSchema: SummarizeMedicalReportInputSchema,
    outputSchema: SummarizeMedicalReportOutputSchema,
  },
  async input => {
    try {
      const {output} = await prompt(input);
      return output!;
    } catch (error: any) {
      console.error('Error summarizing medical report:', error);
      throw new Error(
        `Failed to summarize medical report: ${error.message || error}`
      );
    }
  }
);
