import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getActiveSubscribers } from '@/lib/mail-subscription'
import { sendCustomSignalEmails } from '@/lib/resend'

/**
 * POST /api/mail/send
 * Manual SIGNAL email sending from admin console
 * Admin only endpoint
 */
export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient()

        // Check if user is admin
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        // Check admin status from user metadata
        const isAdmin = user.user_metadata?.is_admin === true ||
            user.app_metadata?.is_admin === true

        if (!isAdmin) {
            return NextResponse.json(
                { error: 'Forbidden: Admin only' },
                { status: 403 }
            )
        }

        // Get request body
        const body = await request.json()
        const { subject, message, url } = body

        // Validation
        if (!url) {
            return NextResponse.json(
                { error: 'URL is required' },
                { status: 400 }
            )
        }

        // Validate URL format
        try {
            new URL(url)
        } catch {
            return NextResponse.json(
                { error: 'Invalid URL format' },
                { status: 400 }
            )
        }

        // Validate message length
        if (message && message.length > 200) {
            return NextResponse.json(
                { error: 'Message should be concise (max 200 characters)' },
                { status: 400 }
            )
        }

        // Validate subject length
        if (subject && subject.length > 80) {
            return NextResponse.json(
                { error: 'Subject should be short (max 80 characters)' },
                { status: 400 }
            )
        }

        // Get all active subscribers
        const { success, subscribers } = await getActiveSubscribers()

        if (!success || subscribers.length === 0) {
            return NextResponse.json(
                { message: 'No active subscribers', sent: 0 },
                { status: 200 }
            )
        }

        // Send custom emails
        const result = await sendCustomSignalEmails(
            subscribers,
            url,
            subject,
            message
        )

        if (!result.success) {
            return NextResponse.json(
                { error: 'Failed to send emails', details: result.error },
                { status: 500 }
            )
        }

        return NextResponse.json({
            success: true,
            sent: subscribers.length,
            message: `SIGNAL sent to ${subscribers.length} subscribers`,
        })

    } catch (error) {
        console.error('Error in /api/mail/send:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
