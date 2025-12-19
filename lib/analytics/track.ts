/**
 * Client-side analytics tracking utilities
 * Manages session IDs and tracks user events
 */

const SESSION_ID_KEY = 'analytics_session_id'
const SESSION_DURATION = 30 * 60 * 1000 // 30 minutes

/**
 * Generate a unique session ID
 */
function generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

/**
 * Get or create session ID from localStorage
 */
export function getSessionId(): string {
    if (typeof window === 'undefined') return ''

    try {
        const stored = localStorage.getItem(SESSION_ID_KEY)
        const sessionData = stored ? JSON.parse(stored) : null

        // Check if session is still valid (within 30 minutes)
        if (sessionData && Date.now() - sessionData.timestamp < SESSION_DURATION) {
            // Update timestamp to extend session
            sessionData.timestamp = Date.now()
            localStorage.setItem(SESSION_ID_KEY, JSON.stringify(sessionData))
            return sessionData.id
        }

        // Create new session
        const newSessionId = generateSessionId()
        const newSessionData = {
            id: newSessionId,
            timestamp: Date.now(),
        }
        localStorage.setItem(SESSION_ID_KEY, JSON.stringify(newSessionData))
        return newSessionId
    } catch (error) {
        console.error('Error managing session ID:', error)
        return generateSessionId()
    }
}

/**
 * Track an analytics event
 */
export async function trackEvent(
    eventType: 'page_view' | 'session_start' | 'session_end',
    pageUrl: string,
    referrer?: string
): Promise<void> {
    if (typeof window === 'undefined') return

    try {
        const sessionId = getSessionId()

        await fetch('/api/analytics/track', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                event_type: eventType,
                session_id: sessionId,
                page_url: pageUrl,
                referrer: referrer || document.referrer,
            }),
        })
    } catch (error) {
        // Silently fail - don't break the app if analytics fails
        console.error('Analytics tracking error:', error)
    }
}

/**
 * Track page view
 */
export function trackPageView(url?: string): void {
    if (typeof window === 'undefined') return

    const pageUrl = url || window.location.pathname
    trackEvent('page_view', pageUrl)
}

/**
 * Initialize analytics tracking
 * Call this on app initialization
 */
export function initAnalytics(): void {
    if (typeof window === 'undefined') return

    // Track initial page view
    trackPageView()

    // Track session start if new session
    const sessionData = localStorage.getItem(SESSION_ID_KEY)
    if (!sessionData) {
        trackEvent('session_start', window.location.pathname)
    }
}
