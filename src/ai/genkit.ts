// Export a factory that dynamically loads genkit and the googleAI plugin at runtime.
// This avoids pulling server-only implementations into static analysis during
// client bundling.
export async function getAI() {
  const { genkit } = await import('genkit');
  const { googleAI } = await import('@genkit-ai/googleai');
  return genkit({ plugins: [googleAI()], model: 'googleai/gemini-2.5-flash' });
}

export async function withAI<T>(fn: (ai: any) => Promise<T>): Promise<T> {
  const ai = await getAI();
  return fn(ai as any);
}
