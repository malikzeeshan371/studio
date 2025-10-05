'use server';

/**
 * @fileOverview Generates a structured report from raw medical text using the Gemini API.
 *
 * - generateStructuredReport - A function that takes raw medical text and returns a structured JSON report.
 * - GenerateStructuredReportInput - The input type for the generateStructuredReport function.
 * - GenerateStructuredReportOutput - The return type for the generateStructuredReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateStructuredReportInputSchema = z.object({
  originalReportText: z
    .string()
    .describe('The raw text of the medical report to be structured.'),
});
export type GenerateStructuredReportInput = z.infer<
  typeof GenerateStructuredReportInputSchema
>;

const TestResultSchema = z.object({
  testName: z.string().describe('The name of the test.'),
  result: z.string().describe('The result of the test.'),
  referenceRange: z.string().describe('The reference range for the test.'),
  notes: z.string().describe('Any notes about the test result.'),
});

const PreviousReportSchema = z.object({
  date: z.string().describe('The date of the previous report.'),
  finding: z.string().describe('A key finding from the previous report.'),
  source: z.string().describe('The source of the previous report.'),
});

const GenerateStructuredReportOutputSchema = z.object({
  summaryParagraph: z
    .string()
    .describe("A 2-3 sentence summary of the patient's condition."),
  testResultsTable: z
    .array(TestResultSchema)
    .describe('Array of key test results (e.g., Hemoglobin, Blood Sugar).'),
  previousReportsTable: z
    .array(PreviousReportSchema)
    .describe('Array of key findings from previous reports/visits.'),
});
export type GenerateStructuredReportOutput = z.infer<
  typeof GenerateStructuredReportOutputSchema
>;

export async function generateStructuredReport(
  input: GenerateStructuredReportInput
): Promise<GenerateStructuredReportOutput> {
  return generateStructuredReportFlow(input);
}

const structuredReportPrompt = ai.definePrompt({
  name: 'structuredReportPrompt',
  input: {schema: GenerateStructuredReportInputSchema},
  output: {schema: GenerateStructuredReportOutputSchema},
  prompt: `You are a professional medical summarization AI. Your task is to analyze the provided raw medical report text and extract the key information into a highly structured JSON format. Provide a single, concise summary paragraph of the patient's current condition and medical history. Then, structure the detailed findings into two arrays of objects: one for current test results, and one for relevant previous medical history.

Raw Medical Report Text: {{{originalReportText}}}`,
  config: {
    responseMimeType: 'application/json',
  },
});

const generateStructuredReportFlow = ai.defineFlow(
  {
    name: 'generateStructuredReportFlow',
    inputSchema: GenerateStructuredReportInputSchema,
    outputSchema: GenerateStructuredReportOutputSchema,
  },
  async input => {
    try {
      const {output} = await structuredReportPrompt(input);
      return output!;
    } catch (error: any) {
      console.error('Error generating structured report:', error);
      throw new Error(
        `Failed to generate structured report: ${error.message || error}`
      );
    }
  }
);
