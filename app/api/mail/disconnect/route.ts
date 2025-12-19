import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { disconnectMailSubscription } from '@/lib/mail-subscription'

/**
 * POST /api/mail/disconnect
 * Unsubscribe user from mail notifications
 * Authenticated users only
 */
export async function POST() {
    try {
        const supabase = await createClient()

        // Check if user is authenticated
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        // Disconnect mail subscription (set status to 'unsub')
        const result = await disconnectMailSubscription(user.id)

        if (!result.success) {
            return NextResponse.json(
                { error: 'Failed to disconnect', details: result.error },
                { status: 500 }
            )
        }

        return NextResponse.json({
            success: true,
            message: 'Successfully disconnected from mail notifications',
        })

    } catch (error) {
        console.error('Error in /api/mail/disconnect:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
