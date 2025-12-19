/**
 * Client-safe analytics formatting utilities
 */

/**
 * Format seconds to human-readable duration
 */
export function formatDuration(seconds: number): string {
    if (seconds < 60) {
        return `${seconds}초`
    }

    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60

    if (minutes < 60) {
        return remainingSeconds > 0 ? `${minutes}분 ${remainingSeconds}초` : `${minutes}분`
    }

    const hours = Math.floor(minutes / 60)
    const remainingMinutes = minutes % 60

    return remainingMinutes > 0 ? `${hours}시간 ${remainingMinutes}분` : `${hours}시간`
}
