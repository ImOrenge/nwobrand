import OpenAI from 'openai';

/**
 * Get OpenAI client instance
 */
export function getOpenAIClient() {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
        throw new Error('Missing OPENAI_API_KEY environment variable');
    }

    return new OpenAI({
        apiKey: apiKey,
    });
}

/**
 * AI model configuration
 */
export const AI_CONFIG = {
    model: 'gpt-4o-mini',
    temperature: 0.7,
    max_tokens: 1024,
    top_p: 0.95,
};
