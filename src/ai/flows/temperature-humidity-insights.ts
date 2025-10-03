// temperature-humidity-insights.ts
"use server";

/**
 * @fileOverview Generates insights and suggestions for improving temperature and humidity conditions.
 *
 * - getTemperatureHumidityInsights - A function that takes temperature and humidity data and returns insights.
 * - TemperatureHumidityInput - The input type for the getTemperatureHumidityInsights function.
 * - TemperatureHumidityOutput - The return type for the getTemperatureHumidityInsights function.
 */

// Note: we avoid importing `ai` or `genkit` at module scope to prevent bundlers
// from pulling server-only dependencies into client bundles. `genkit` is
// dynamically imported inside the server function below.
import { z } from 'zod';

const TemperatureHumidityInputSchema = z.object({
  temperature: z.number().describe('The current temperature in Celsius.'),
  humidity: z.number().describe('The current humidity as a percentage.'),
  historicalData: z
    .string()
    .describe(
      'Historical temperature and humidity data in JSON format. Each entry should include timestamp, temperature, and humidity.'
    ),
});
export type TemperatureHumidityInput = z.infer<typeof TemperatureHumidityInputSchema>;

const TemperatureHumidityOutputSchema = z.object({
  insights: z.string().describe('Insights on the current temperature and humidity conditions.'),
  suggestions: z.string().describe('Suggestions for improving the temperature and humidity conditions.'),
});
export type TemperatureHumidityOutput = z.infer<typeof TemperatureHumidityOutputSchema>;

export async function getTemperatureHumidityInsights(
  input: TemperatureHumidityInput
): Promise<TemperatureHumidityOutput> {
  // Dynamic import of genkit to keep this module safe for client-side analysis
  const { genkit } = await import('genkit');
  const { googleAI } = await import('@genkit-ai/googleai');
  const { ai: _ai } = await import('@/ai/genkit');
  // If the project provides `ai` via '@/ai/genkit' we prefer using it;
  // otherwise, create a local instance (fallback).
  const ai = (_ai as any) ?? genkit({ plugins: [googleAI()], model: 'googleai/gemini-2.5-flash' });

  const prompt = ai.definePrompt({
    name: 'temperatureHumidityInsightsPrompt',
    input: { schema: TemperatureHumidityInputSchema as any },
    output: { schema: TemperatureHumidityOutputSchema as any },
    prompt: `You are an expert in environmental control and provide insights and suggestions based on temperature and humidity data.

  Analyze the following data and provide insights and suggestions for improvement.

  Current Temperature: {{temperature}} Celsius
  Current Humidity: {{humidity}}%
  Historical Data: {{historicalData}}

  Respond with insights and suggestions.`,
  });

  const temperatureHumidityInsightsFlow = ai.defineFlow(
    {
      name: 'temperatureHumidityInsightsFlow',
      inputSchema: TemperatureHumidityInputSchema as any,
      outputSchema: TemperatureHumidityOutputSchema as any,
    },
    async input => {
      const { output } = await prompt(input);
      return output!;
    }
  );

  return temperatureHumidityInsightsFlow(input as any);
}

// flow is now created dynamically inside the function to avoid top-level genkit import
