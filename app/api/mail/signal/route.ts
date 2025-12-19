import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getActiveSubscribers, logSentEmail, wasEmailSent } from '@/lib/mail-subscription'
import { sendBatchSignalEmails } from '@/lib/resend'

/**
 * POST /api/mail/signal
 * Send SIGNAL email to all active subscribers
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
        const { slug, title, logId } = body

        if (!slug) {
            return NextResponse.json(
                { error: 'Missing required field: slug' },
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

        // Filter out emails that were already sent within 24 hours (if logId provided)
        let recipientsToSend = subscribers

        if (logId) {
            const filtered = []
            for (const email of subscribers) {
                const alreadySent = await wasEmailSent(logId, email)
                if (!alreadySent) {
                    filtered.push(email)
                }
            }
            recipientsToSend = filtered
        }

        if (recipientsToSend.length === 0) {
            return NextResponse.json(
                { message: 'All recipients already received this email', sent: 0 },
                { status: 200 }
            )
        }

        // Send batch emails
        const result = await sendBatchSignalEmails(recipientsToSend, slug, title)

        if (!result.success) {
            return NextResponse.json(
                { error: 'Failed to send emails', details: result.error },
                { status: 500 }
            )
        }

        // Log sent emails
        if (logId) {
            for (const email of recipientsToSend) {
                await logSentEmail(logId, email)
            }
        }

        return NextResponse.json({
            success: true,
            sent: recipientsToSend.length,
            message: `SIGNAL sent to ${recipientsToSend.length} subscribers`,
        })

    } catch (error) {
        console.error('Error in /api/mail/signal:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
