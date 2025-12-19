import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { reconnectMailSubscription } from '@/lib/mail-subscription'

export async function POST() {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        const result = await reconnectMailSubscription(user.id)

        if (!result.success) {
            return NextResponse.json(
                { error: 'Failed to reconnect. Make sure you previously had an active subscription.' },
                { status: 400 }
            )
        }

        return NextResponse.json({
            success: true,
            message: 'Successfully reconnected to SIGNAL emails'
        })
    } catch (error) {
        console.error('Reconnect API error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
