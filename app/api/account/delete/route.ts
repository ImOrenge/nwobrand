import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { deleteUserAccount } from '@/lib/settings-actions'

export async function POST(request: Request) {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        const body = await request.json()
        const { confirmed } = body

        if (!confirmed) {
            return NextResponse.json(
                { error: 'Confirmation required' },
                { status: 400 }
            )
        }

        const result = await deleteUserAccount(true)

        if (!result.success) {
            return NextResponse.json(
                { error: result.error || 'Failed to delete account' },
                { status: 500 }
            )
        }

        // Sign out the user after successful deletion
        await supabase.auth.signOut()

        return NextResponse.json({
            success: true,
            message: 'Account successfully deleted'
        })
    } catch (error) {
        console.error('Delete account API error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
