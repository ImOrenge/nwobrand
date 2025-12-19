'use server'

import { createClient } from '@/lib/supabase/server'
import { getUserMailSubscription } from '@/lib/mail-subscription'

/**
 * Get current user's mail subscription status
 */
export async function getMailSubscriptionStatus() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Unauthorized' }
    }

    const result = await getUserMailSubscription(user.id)

    if (!result.success) {
        return { error: 'Failed to fetch subscription status' }
    }

    return { subscription: result.subscription }
}

/**
 * Delete user account (requires confirmation)
 * Note: Analytics data is preserved; only auth user and related subscriptions/purchases are deleted
 */
export async function deleteUserAccount(confirmed: boolean) {
    if (!confirmed) {
        return { success: false, error: 'Confirmation required' }
    }

    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { success: false, error: 'Unauthorized' }
    }

    // Delete the user from Supabase Auth
    // This will cascade delete related data (mail_subscriptions, purchases, etc.)
    // Analytics data is preserved as it's not linked via foreign key
    const { error } = await supabase.auth.admin.deleteUser(user.id)

    if (error) {
        console.error('Failed to delete user account:', error)
        return { success: false, error: error.message }
    }

    return { success: true }
}
