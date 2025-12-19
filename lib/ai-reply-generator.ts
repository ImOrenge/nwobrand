'use server'

import { getGeminiClient, AI_CONFIG } from './gemini-client';
import { createClient } from './supabase/server';

export interface AIReplyResult {
    reply: string;
    confidence: number;
    requiresReview: boolean;
    promptUsed?: string;
    error?: string;
}

interface AIPrompt {
    id: string;
    name: string;
    display_name: string;
    system_prompt: string;
    is_active: boolean;
}

/**
 * Get active AI prompt from database
 */
async function getActivePrompt(): Promise<AIPrompt | null> {
    const supabase = await createClient();

    const { data, error } = await supabase
        .from('ai_inquiry_prompts')
        .select('*')
        .eq('is_active', true)
        .single();

    if (error) {
        console.error('Failed to get active prompt:', error);
        return null;
    }

    return data as AIPrompt;
}

/**
 * Get specific AI prompt by ID
 */
async function getPromptById(promptId: string): Promise<AIPrompt | null> {
    const supabase = await createClient();

    const { data, error } = await supabase
        .from('ai_inquiry_prompts')
        .select('*')
        .eq('id', promptId)
        .single();

    if (error) {
        console.error('Failed to get prompt by ID:', error);
        return null;
    }

    return data as AIPrompt;
}

/**
 * Default fallback prompt if database prompts are not available
 */
const DEFAULT_SYSTEM_PROMPT = `You are a professional customer support AI for a digital archive platform. 
Respond in Korean with a formal, respectful tone (합니다/습니다 style). 
Be precise, informative, and helpful. Keep responses concise but thorough.
Structure your response clearly and include relevant technical details when appropriate.`;

/**
 * Calculate confidence score based on response quality
 * Returns a value between 0 and 1
 */
function calculateConfidence(reply: string, title: string, message: string): number {
    let confidence = 0.7; // Base confidence

    // Length check: not too short, not too long
    const replyLength = reply.length;
    if (replyLength > 50 && replyLength < 500) {
        confidence += 0.1;
    } else if (replyLength < 30) {
        confidence -= 0.2;
    }

    // Check if reply addresses the inquiry
    const inquiryKeywords = [...title.split(' '), ...message.split(' ')]
        .filter(word => word.length > 2)
        .slice(0, 5);

    const keywordMatches = inquiryKeywords.filter(keyword =>
        reply.toLowerCase().includes(keyword.toLowerCase())
    ).length;

    if (keywordMatches >= 2) {
        confidence += 0.1;
    }

    // Avoid overly generic responses
    const genericPhrases = ['알려드립니다', '감사합니다', '문의 주셔서'];
    const hasSpecificContent = !genericPhrases.every(phrase => reply.includes(phrase));

    if (hasSpecificContent) {
        confidence += 0.05;
    }

    // Cap between 0 and 1
    return Math.max(0, Math.min(1, confidence));
}

/**
 * Generate AI reply for an inquiry
 */
export async function generateAIReply(
    title: string,
    message: string,
    customPromptId?: string
): Promise<AIReplyResult> {
    try {
        // Load prompt (custom, active, or default)
        let prompt: AIPrompt | null = null;
        let promptName = 'default';

        if (customPromptId) {
            prompt = await getPromptById(customPromptId);
            if (prompt) {
                promptName = prompt.name;
            }
        }

        if (!prompt) {
            prompt = await getActivePrompt();
            if (prompt) {
                promptName = prompt.name;
            }
        }

        const systemPrompt = prompt?.system_prompt || DEFAULT_SYSTEM_PROMPT;

        // Initialize Gemini client
        const genAI = getGeminiClient();
        const model = genAI.getGenerativeModel({
            model: AI_CONFIG.model,
            generationConfig: AI_CONFIG.generationConfig,
            safetySettings: AI_CONFIG.safetySettings as any,
        });

        // Create prompt
        const userPrompt = `사용자 문의:
제목: ${title}
내용: ${message}

위 문의에 대해 친절하고 정확한 답변을 작성해주세요. 한국어로 답변하며, 사용자가 쉽게 이해할 수 있도록 명확하게 설명해주세요.`;

        // Generate response
        const chat = model.startChat({
            history: [
                {
                    role: 'user',
                    parts: [{ text: systemPrompt }],
                },
                {
                    role: 'model',
                    parts: [{ text: '네, 이해했습니다. 해당 톤과 스타일로 답변하겠습니다.' }],
                },
            ],
        });

        const result = await chat.sendMessage(userPrompt);
        const response = result.response;
        const reply = response.text();

        // Calculate confidence
        const confidence = calculateConfidence(reply, title, message);

        // Determine if human review is needed
        const requiresReview = confidence < 0.8;

        return {
            reply,
            confidence,
            requiresReview,
            promptUsed: promptName,
        };

    } catch (error) {
        console.error('Failed to generate AI reply:', error);
        return {
            reply: '',
            confidence: 0,
            requiresReview: true,
            error: error instanceof Error ? error.message : 'Unknown error occurred',
        };
    }
}
