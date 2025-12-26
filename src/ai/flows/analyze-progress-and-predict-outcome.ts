'use server';
/**
 * @fileOverview Analyzes user progress updates and predicts goal achievement.
 *
 * - analyzeProgressAndPredictOutcome - Analyzes progress and predicts outcome.
 * - AnalyzeProgressInput - The input type for analyzeProgressAndPredictOutcome function.
 * - AnalyzeProgressOutput - The return type for analyzeProgressAndPredictOutcome function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeProgressInputSchema = z.object({
  dailyTarget: z.string().describe('The daily target set by the user.'),
  learningsLog: z.string().describe('The user provided learnings log.'),
  progressUpdate: z.string().describe('The user provided progress update.'),
});
export type AnalyzeProgressInput = z.infer<typeof AnalyzeProgressInputSchema>;

const AnalyzeProgressOutputSchema = z.object({
  willAchieveGoals: z
    .boolean()
    .describe('Whether the user is likely to achieve their goals.'),
  summary: z
    .string()
    .describe('A summary of the analysis and prediction, and why.'),
});
export type AnalyzeProgressOutput = z.infer<typeof AnalyzeProgressOutputSchema>;

export async function analyzeProgressAndPredictOutcome(
  input: AnalyzeProgressInput
): Promise<AnalyzeProgressOutput> {
  return analyzeProgressAndPredictOutcomeFlow(input);
}

const analyzeProgressAndPredictOutcomePrompt = ai.definePrompt({
  name: 'analyzeProgressAndPredictOutcomePrompt',
  input: {schema: AnalyzeProgressInputSchema},
  output: {schema: AnalyzeProgressOutputSchema},
  prompt: `You are an AI assistant that analyzes a user's progress updates, learnings log and daily target, and predicts whether they will achieve their goals.

Given the following information:

Daily Target: {{{dailyTarget}}}
Learnings Log: {{{learningsLog}}}
Progress Update: {{{progressUpdate}}}

Analyze the progress update in the context of the daily target and learnings log.  Make a prediction as to whether the user will achieve their goals.  Explain your reasoning in the summary.

Set the 'willAchieveGoals' field to true if the user is likely to achieve their goals, and false otherwise.`,
});

const analyzeProgressAndPredictOutcomeFlow = ai.defineFlow(
  {
    name: 'analyzeProgressAndPredictOutcomeFlow',
    inputSchema: AnalyzeProgressInputSchema,
    outputSchema: AnalyzeProgressOutputSchema,
  },
  async input => {
    const {output} = await analyzeProgressAndPredictOutcomePrompt(input);
    return output!;
  }
);
