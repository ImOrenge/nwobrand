import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

/**
 * POST /api/analytics/track
 * Public endpoint for tracking user events
 * Body:
 *   - event_type: 'page_view' | 'session_start' | 'session_end'
 *   - session_id: string (generated client-side)
 *   - page_url: string
 *   - referrer?: string
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { event_type, session_id, page_url, referrer } = body

        // Validate required fields
        if (!event_type || !session_id || !page_url) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Missing required fields: event_type, session_id, page_url',
                },
                { status: 400 }
            )
        }

        // Validate event_type
        if (!['page_view', 'session_start', 'session_end'].includes(event_type)) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Invalid event_type',
                },
                { status: 400 }
            )
        }

        const supabase = await createClient()

        // Get current user if authenticated
        const { data: { user } } = await supabase.auth.getUser()

        // Get user agent from request headers
        const userAgent = request.headers.get('user-agent') || undefined

        // Insert event
        const { error } = await supabase.from('analytics_events').insert({
            event_type,
            session_id,
            user_id: user?.id || null,
            page_url,
            referrer: referrer || null,
            user_agent: userAgent,
            metadata: {},
        })

        if (error) {
            console.error('Error inserting analytics event:', error)
            return NextResponse.json(
                {
                    success: false,
                    error: 'Failed to track event',
                },
                { status: 500 }
            )
        }

        return NextResponse.json({
            success: true,
        })
    } catch (error) {
        console.error('Error in analytics tracking:', error)
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to process tracking request',
            },
            { status: 500 }
        )
    }
}
