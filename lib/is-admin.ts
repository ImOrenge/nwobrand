'use server'

import { createClient } from '@/lib/supabase/server'

/**
 * Check if the current authenticated user has admin privileges
 * @returns true if user is logged in and has is_admin flag in user_metadata
 */
export async function isAdmin(): Promise<boolean> {
    const supabase = await createClient()
    const { data: { session } } = await supabase.auth.getSession()

    if (!session?.user) {
        return false
    }

    // Check if user has is_admin flag in their user_metadata
    return session.user.user_metadata?.is_admin === true
}
