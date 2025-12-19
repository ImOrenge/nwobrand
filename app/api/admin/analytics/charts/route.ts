import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'
export const revalidate = 0

/**
 * GET /api/admin/analytics/charts
 * Returns time-series data for chart visualization
 * Query params:
 *   - type: 'visitors' | 'pageviews' | 'duration' (default: 'visitors')
 *   - range: '7d' | '30d' | '90d' (default: '7d')
 */
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const type = searchParams.get('type') || 'visitors'
        const range = searchParams.get('range') || '7d'

        // Parse range to days
        const daysMap: Record<string, number> = {
            '7d': 7,
            '30d': 30,
            '90d': 90,
        }
        const days = daysMap[range] || 7

        const supabase = await createAdminClient()

        // Generate date range
        const dates: string[] = []
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date()
            date.setDate(date.getDate() - i)
            dates.push(date.toISOString().split('T')[0])
        }

        if (type === 'visitors') {
            // Get unique visitors per day
            const { data: events } = await supabase
                .from('analytics_events')
                .select('created_at, session_id, user_id')
                .gte('created_at', new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString())

            // Group by date
            const visitorsByDate: Record<string, Set<string>> = {}
            dates.forEach(date => {
                visitorsByDate[date] = new Set()
            })

            events?.forEach(event => {
                const date = event.created_at.split('T')[0]
                if (visitorsByDate[date]) {
                    const identifier = event.user_id || event.session_id
                    visitorsByDate[date].add(identifier)
                }
            })

            const chartData = dates.map(date => ({
                date,
                value: visitorsByDate[date]?.size || 0,
            }))

            return NextResponse.json({
                success: true,
                data: chartData,
            })
        }

        if (type === 'pageviews') {
            // Get page views per day
            const { data: events } = await supabase
                .from('analytics_events')
                .select('created_at')
                .eq('event_type', 'page_view')
                .gte('created_at', new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString())

            // Group by date
            const pageviewsByDate: Record<string, number> = {}
            dates.forEach(date => {
                pageviewsByDate[date] = 0
            })

            events?.forEach(event => {
                const date = event.created_at.split('T')[0]
                if (pageviewsByDate[date] !== undefined) {
                    pageviewsByDate[date]++
                }
            })

            const chartData = dates.map(date => ({
                date,
                value: pageviewsByDate[date] || 0,
            }))

            return NextResponse.json({
                success: true,
                data: chartData,
            })
        }

        if (type === 'duration') {
            // Get average session duration per day
            const { data: events } = await supabase
                .from('analytics_events')
                .select('created_at, session_id')
                .gte('created_at', new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString())
                .order('created_at', { ascending: true })

            // Group sessions by date and calculate duration
            const sessionsByDate: Record<string, Record<string, { first: Date; last: Date }>> = {}
            dates.forEach(date => {
                sessionsByDate[date] = {}
            })

            events?.forEach(event => {
                const date = event.created_at.split('T')[0]
                const eventTime = new Date(event.created_at)

                if (sessionsByDate[date] !== undefined) {
                    if (!sessionsByDate[date][event.session_id]) {
                        sessionsByDate[date][event.session_id] = {
                            first: eventTime,
                            last: eventTime,
                        }
                    } else {
                        sessionsByDate[date][event.session_id].last = eventTime
                    }
                }
            })

            const chartData = dates.map(date => {
                const sessions = Object.values(sessionsByDate[date] || {})
                if (sessions.length === 0) {
                    return { date, value: 0 }
                }

                const totalDuration = sessions.reduce((sum, session) => {
                    return sum + (session.last.getTime() - session.first.getTime()) / 1000
                }, 0)

                const avgDuration = Math.round(totalDuration / sessions.length)
                return { date, value: avgDuration }
            })

            return NextResponse.json({
                success: true,
                data: chartData,
            })
        }

        return NextResponse.json(
            {
                success: false,
                error: 'Invalid chart type',
            },
            { status: 400 }
        )
    } catch (error) {
        console.error('Error fetching chart data:', error)
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to fetch chart data',
            },
            { status: 500 }
        )
    }
}
