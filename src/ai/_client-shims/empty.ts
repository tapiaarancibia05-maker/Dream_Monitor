// Empty shim used for client-side builds when server-only modules are referenced
export default {};

// Export all the functions that Genkit might need
export const embedderActionMetadata = () => {};
export const embedderRef = () => {};
export const modelActionMetadata = () => {};
export const logger = { info: () => {}, error: () => {}, warn: () => {} };
export const modelRef = () => {};
export const genkitPlugin = () => {};

export const __isClientShim = true;
