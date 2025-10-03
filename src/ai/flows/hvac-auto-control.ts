// HVACAutoControl Flow
"use server";

/**
 * @fileOverview This file defines the HVACAutoControl flow, which automatically
 * adjusts simulated cooling output based on temperature, humidity, and user-defined
 * optimal conditions.
 *
 * @exports hvacAutoControl - The main function to trigger the HVAC auto-control flow.
 * @exports HvacAutoControlInput - The input type for the hvacAutoControl function.
 * @exports HvacAutoControlOutput - The output type for the hvacAutoControl function.
 */

// Avoid importing genkit at module scope so bundlers don't pull server-only deps
import { z } from 'zod';

const HvacAutoControlInputSchema = z.object({
  temperature: z.number().describe('Current temperature in Celsius.'),
  humidity: z.number().describe('Current humidity percentage.'),
  optimalTemperature: z.number().describe('Optimal temperature in Celsius as defined by the user.'),
  optimalHumidity: z.number().describe('Optimal humidity percentage as defined by the user.'),
});
export type HvacAutoControlInput = z.infer<typeof HvacAutoControlInputSchema>;

const HvacAutoControlOutputSchema = z.object({
  coolingOutput: z
    .number()
    .describe(
      'The recommended cooling output percentage (0-100) to adjust the HVAC system to achieve optimal conditions.'
    ),
  explanation: z.string().describe('Explanation of why the cooling output was adjusted.'),
});
export type HvacAutoControlOutput = z.infer<typeof HvacAutoControlOutputSchema>;

export async function hvacAutoControl(input: HvacAutoControlInput): Promise<HvacAutoControlOutput> {
  // Dynamic import to avoid client-side bundling of server-only deps
  const { genkit } = await import('genkit');
  const { googleAI } = await import('@genkit-ai/googleai');
  const { ai: _ai } = await import('@/ai/genkit');
  const ai = (_ai as any) ?? genkit({ plugins: [googleAI()], model: 'googleai/gemini-2.5-flash' });

  const hvacAutoControlPrompt = ai.definePrompt({
    name: 'hvacAutoControlPrompt',
    input: { schema: HvacAutoControlInputSchema as any },
    output: { schema: HvacAutoControlOutputSchema as any },
    prompt: `You are an HVAC automation expert. You will receive the current temperature, humidity,
and the user-defined optimal temperature and humidity. Based on this information, you will determine the
optimal cooling output (as a percentage between 0 and 100) needed to reach the desired conditions.

Current Temperature: {{temperature}}°C
Current Humidity: {{humidity}}%
Optimal Temperature: {{optimalTemperature}}°C
Optimal Humidity: {{optimalHumidity}}%

Provide a coolingOutput value between 0 and 100 and explanation for why the cooling output was adjusted.
`,
  });

  const hvacAutoControlFlow = ai.defineFlow(
    {
      name: 'hvacAutoControlFlow',
      inputSchema: HvacAutoControlInputSchema as any,
      outputSchema: HvacAutoControlOutputSchema as any,
    },
    async (input: any) => {
      const { output } = await hvacAutoControlPrompt(input);
      return output!;
    }
  );

  return hvacAutoControlFlow(input as any);
}
