import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'
export const revalidate = 0

/**
 * GET /api/admin/analytics/stats
 * Returns overall statistics for the admin dashboard
 * - Total users (registered accounts)
 * - Active users (today, this week, this month)
 * - Total sessions
 * - Average session duration
 */
export async function GET() {
    try {
        const supabase = await createAdminClient()

        // Get total registered users count
        const { count: totalUsers } = await supabase
            .from('auth.users')
            .select('*', { count: 'exact', head: true })
            .is('deleted_at', null)

        // Get unique visitors today
        const { data: todayVisitors } = await supabase
            .rpc('get_unique_visitors_count', { days_ago: 1 })

        // Get unique visitors this week
        const { data: weekVisitors } = await supabase
            .rpc('get_unique_visitors_count', { days_ago: 7 })

        // Get unique visitors this month
        const { data: monthVisitors } = await supabase
            .rpc('get_unique_visitors_count', { days_ago: 30 })

        // Get total sessions count
        const { count: totalSessions } = await supabase
            .from('analytics_events')
            .select('session_id', { count: 'exact', head: true })

        // Get average session duration in seconds
        const { data: avgDuration } = await supabase
            .rpc('get_avg_session_duration_seconds')

        // Get total page views
        const { count: totalPageViews } = await supabase
            .from('analytics_events')
            .select('*', { count: 'exact', head: true })
            .eq('event_type', 'page_view')

        return NextResponse.json({
            success: true,
            data: {
                totalUsers: totalUsers || 0,
                activeToday: todayVisitors || 0,
                activeThisWeek: weekVisitors || 0,
                activeThisMonth: monthVisitors || 0,
                totalSessions: totalSessions || 0,
                avgSessionDuration: avgDuration || 0,
                totalPageViews: totalPageViews || 0,
            },
        })
    } catch (error) {
        console.error('Error fetching analytics stats:', error)
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to fetch analytics statistics',
            },
            { status: 500 }
        )
    }
}
