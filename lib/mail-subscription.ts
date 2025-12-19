import { createClient } from '@/lib/supabase/server'

export type MailStatus = 'none' | 'pending' | 'active' | 'unsub'

export interface MailSubscription {
    user_id: string
    email: string
    consent: boolean
    status: MailStatus
    created_at: string
    updated_at: string
}

/**
 * Create or update mail subscription on signup
 */
export async function createMailSubscription(
    userId: string,
    email: string,
    consent: boolean
) {
    const supabase = await createClient()

    const status: MailStatus = consent ? 'pending' : 'none'

    const { data, error } = await supabase
        .from('mail_subscriptions')
        .upsert({
            user_id: userId,
            email,
            consent,
            status,
        })
        .select()
        .single()

    if (error) {
        console.error('Failed to create mail subscription:', error)
        return { success: false, error }
    }

    return { success: true, data }
}

/**
 * Activate mail subscription after OTP verification
 * Only activates if status is 'pending'
 */
export async function activateMailSubscription(userId: string) {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('mail_subscriptions')
        .update({ status: 'active' })
        .eq('user_id', userId)
        .eq('status', 'pending')
        .select()
        .single()

    if (error) {
        console.error('Failed to activate mail subscription:', error)
        return { success: false, error }
    }

    return { success: true, data }
}

/**
 * Disconnect (unsubscribe) mail subscription
 */
export async function disconnectMailSubscription(userId: string) {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('mail_subscriptions')
        .update({ status: 'unsub' })
        .eq('user_id', userId)
        .select()
        .single()

    if (error) {
        console.error('Failed to disconnect mail subscription:', error)
        return { success: false, error }
    }

    return { success: true, data }
}

/**
 * Reconnect (resubscribe) mail subscription
 * Only works if user previously disconnected (status = 'unsub')
 */
export async function reconnectMailSubscription(userId: string) {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('mail_subscriptions')
        .update({ status: 'active' })
        .eq('user_id', userId)
        .eq('status', 'unsub')
        .eq('consent', true)
        .select()
        .single()

    if (error) {
        console.error('Failed to reconnect mail subscription:', error)
        return { success: false, error }
    }

    return { success: true, data }
}

/**
 * Get all active subscribers for SIGNAL sending
 * Requires admin privileges
 */
export async function getActiveSubscribers() {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('mail_subscriptions')
        .select('email')
        .eq('status', 'active')
        .eq('consent', true)

    if (error) {
        console.error('Failed to get active subscribers:', error)
        return { success: false, error, subscribers: [] }
    }

    const subscribers = data.map(sub => sub.email)
    return { success: true, subscribers }
}

/**
 * Check if email was already sent for this log (within 24 hours)
 */
export async function wasEmailSent(logId: string, email: string): Promise<boolean> {
    const supabase = await createClient()

    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()

    const { data, error } = await supabase
        .from('mail_sent_log')
        .select('id')
        .eq('log_id', logId)
        .eq('email', email)
        .gte('sent_at', twentyFourHoursAgo)
        .limit(1)

    if (error) {
        console.error('Error checking sent log:', error)
        return false
    }

    return data && data.length > 0
}

/**
 * Log sent email to prevent duplicates
 */
export async function logSentEmail(logId: string, email: string) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('mail_sent_log')
        .insert({
            log_id: logId,
            email,
        })

    if (error) {
        console.error('Failed to log sent email:', error)
    }
}

/**
 * Get user's mail subscription status
 */
export async function getUserMailSubscription(userId: string) {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('mail_subscriptions')
        .select('*')
        .eq('user_id', userId)
        .single()

    if (error) {
        console.error('Failed to get mail subscription:', error)
        return { success: false, error, subscription: null }
    }

    return { success: true, subscription: data }
}
