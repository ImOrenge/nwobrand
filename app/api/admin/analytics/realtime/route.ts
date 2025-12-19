import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'
export const revalidate = 0

/**
 * GET /api/admin/analytics/realtime
 * Returns real-time connection statistics
 * - Current active sessions (sessions with events in last 15 minutes)
 * - Active users count
 * - Current page distribution
 */
export async function GET() {
    try {
        const supabase = await createAdminClient()

        // Get active sessions count (last 15 minutes)
        const { data: activeSessions } = await supabase
            .rpc('get_active_sessions_count')

        // Get recent events for page distribution
        const { data: recentEvents } = await supabase
            .from('analytics_events')
            .select('page_url, session_id')
            .gte('created_at', new Date(Date.now() - 15 * 60 * 1000).toISOString())
            .order('created_at', { ascending: false })

        // Calculate unique active users
        const uniqueSessions = new Set(recentEvents?.map(e => e.session_id) || [])
        const activeUsers = uniqueSessions.size

        // Calculate page distribution
        const pageDistribution: Record<string, number> = {}
        const sessionLastPage: Record<string, string> = {}

        // Get the latest page for each session
        recentEvents?.forEach(event => {
            if (!sessionLastPage[event.session_id]) {
                sessionLastPage[event.session_id] = event.page_url
            }
        })

        // Count sessions per page
        Object.values(sessionLastPage).forEach(pageUrl => {
            pageDistribution[pageUrl] = (pageDistribution[pageUrl] || 0) + 1
        })

        // Convert to array and sort by count
        const topPages = Object.entries(pageDistribution)
            .map(([url, count]) => ({ url, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10) // Top 10 pages

        return NextResponse.json({
            success: true,
            data: {
                activeSessions: activeSessions || 0,
                activeUsers,
                topPages,
                lastUpdated: new Date().toISOString(),
            },
        })
    } catch (error) {
        console.error('Error fetching real-time analytics:', error)
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to fetch real-time analytics',
            },
            { status: 500 }
        )
    }
}
