'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { initAnalytics, trackPageView } from '@/lib/analytics/track'

/**
 * Analytics tracking component
 * Tracks page views and initializes analytics session
 */
export default function AnalyticsTracker() {
    const pathname = usePathname()

    useEffect(() => {
        // Initialize analytics on mount
        initAnalytics()
    }, [])

    useEffect(() => {
        // Track page view on route change
        if (pathname) {
            trackPageView(pathname)
        }
    }, [pathname])

    return null
}
