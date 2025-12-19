/**
 * Profanity filter and violation tracking for inquiry system
 */

// Korean profanity words list (basic examples - expand as needed)
const PROFANITY_WORDS = [
    '씨발', '시발', '병신', '개새끼', '새끼', '지랄', '좆', '쓰레기',
    '꺼져', '죽어', '미친', '니미', '엿먹어', '염병', '호로', '망나니',
    'fuck', 'shit', 'bitch', 'damn', 'ass', 'dick', 'pussy'
]

/**
 * Check if text contains profanity
 */
export function containsProfanity(text: string): boolean {
    const lowerText = text.toLowerCase()

    return PROFANITY_WORDS.some(word => {
        const lowerWord = word.toLowerCase()
        return lowerText.includes(lowerWord)
    })
}

/**
 * Get matched profanity words from text
 */
export function getMatchedProfanity(text: string): string[] {
    const lowerText = text.toLowerCase()

    return PROFANITY_WORDS.filter(word => {
        const lowerWord = word.toLowerCase()
        return lowerText.includes(lowerWord)
    })
}

/**
 * Clean profanity from text (replace with asterisks)
 */
export function cleanProfanity(text: string): string {
    let cleanedText = text

    PROFANITY_WORDS.forEach(word => {
        const regex = new RegExp(word, 'gi')
        const replacement = '*'.repeat(word.length)
        cleanedText = cleanedText.replace(regex, replacement)
    })

    return cleanedText
}
