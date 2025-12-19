/**
 * Server-side analytics query utilities
 * Helper functions for fetching and computing analytics data
 */

import { createAdminClient } from '@/lib/supabase/server'

export interface AnalyticsStats {
    totalUsers: number
    activeToday: number
    activeThisWeek: number
    activeThisMonth: number
    totalSessions: number
    avgSessionDuration: number
    totalPageViews: number
}

export interface RealtimeStats {
    activeSessions: number
    activeUsers: number
    topPages: Array<{ url: string; count: number }>
}

export interface ChartDataPoint {
    date: string
    value: number
}

/**
 * Fetch overall analytics statistics
 */
export async function getAnalyticsStats(): Promise<AnalyticsStats> {
    const supabase = await createAdminClient()

    try {
        // Get total registered users
        const { count: totalUsers } = await supabase
            .from('auth.users')
            .select('*', { count: 'exact', head: true })
            .is('deleted_at', null)

        // Get active users counts
        const { data: todayVisitors } = await supabase.rpc('get_unique_visitors_count', {
            days_ago: 1,
        })
        const { data: weekVisitors } = await supabase.rpc('get_unique_visitors_count', {
            days_ago: 7,
        })
        const { data: monthVisitors } = await supabase.rpc('get_unique_visitors_count', {
            days_ago: 30,
        })

        // Get session stats
        const { count: totalSessions } = await supabase
            .from('analytics_events')
            .select('session_id', { count: 'exact', head: true })

        const { data: avgDuration } = await supabase.rpc('get_avg_session_duration_seconds')

        const { count: totalPageViews } = await supabase
            .from('analytics_events')
            .select('*', { count: 'exact', head: true })
            .eq('event_type', 'page_view')

        return {
            totalUsers: totalUsers || 0,
            activeToday: todayVisitors || 0,
            activeThisWeek: weekVisitors || 0,
            activeThisMonth: monthVisitors || 0,
            totalSessions: totalSessions || 0,
            avgSessionDuration: avgDuration || 0,
            totalPageViews: totalPageViews || 0,
        }
    } catch (error) {
        console.error('Error fetching analytics stats:', error)
        return {
            totalUsers: 0,
            activeToday: 0,
            activeThisWeek: 0,
            activeThisMonth: 0,
            totalSessions: 0,
            avgSessionDuration: 0,
            totalPageViews: 0,
        }
    }
}
