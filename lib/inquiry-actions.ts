'use server'

import { createClient } from '@/lib/supabase/server'

export type InquiryStatus = 'pending' | 'accepted' | 'answered' | 'rejected' | 'closed'

export interface Inquiry {
    id: string
    user_id: string
    user_email: string
    title: string
    message: string
    status: InquiryStatus
    admin_reply: string | null
    admin_id: string | null
    created_at: string
    updated_at: string
    replied_at: string | null
}

/**
 * Check if user has a pending inquiry
 */
export async function hasPendingInquiry() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Unauthorized', hasPending: false }
    }

    const { data, error } = await supabase
        .from('inquiries')
        .select('id')
        .eq('user_id', user.id)
        .eq('status', 'pending')
        .limit(1)

    if (error) {
        console.error('Error checking pending inquiry:', error)
        return { error: error.message, hasPending: false }
    }

    return { hasPending: data && data.length > 0 }
}

/**
 * Create new inquiry (user only)
 */
export async function createInquiry(title: string, message: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { success: false, error: 'Unauthorized' }
    }

    // Check if user already has a pending inquiry
    const pendingCheck = await hasPendingInquiry()
    if (pendingCheck.hasPending) {
        return { success: false, error: 'You already have a pending inquiry. Please wait for admin response.' }
    }

    const { data, error } = await supabase
        .from('inquiries')
        .insert({
            user_id: user.id,
            user_email: user.email || '',
            title,
            message,
            status: 'pending'
        })
        .select()
        .single()

    if (error) {
        console.error('Failed to create inquiry:', error)
        return { success: false, error: error.message }
    }

    return { success: true, inquiry: data }
}

/**
 * Get user's own inquiries
 */
export async function getUserInquiries() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Unauthorized', inquiries: [] }
    }

    const { data, error } = await supabase
        .from('inquiries')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Failed to get user inquiries:', error)
        return { error: error.message, inquiries: [] }
    }

    return { inquiries: data as Inquiry[] }
}

/**
 * Get all inquiries (admin only, with optional status filter)
 */
export async function getAdminInquiries(status?: InquiryStatus) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Unauthorized', inquiries: [] }
    }

    // Check if user is admin
    const { data: userData } = await supabase.auth.getUser()
    const isAdmin = userData.user?.user_metadata?.is_admin === true

    if (!isAdmin) {
        return { error: 'Admin access required', inquiries: [] }
    }

    let query = supabase
        .from('inquiries')
        .select('*')
        .order('created_at', { ascending: false })

    if (status) {
        query = query.eq('status', status)
    }

    const { data, error } = await query

    if (error) {
        console.error('Failed to get admin inquiries:', error)
        return { error: error.message, inquiries: [] }
    }

    return { inquiries: data as Inquiry[] }
}

/**
 * Accept inquiry (admin only)
 */
export async function acceptInquiry(inquiryId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { success: false, error: 'Unauthorized' }
    }

    const { data, error } = await supabase
        .from('inquiries')
        .update({
            status: 'accepted',
            admin_id: user.id
        })
        .eq('id', inquiryId)
        .select()
        .single()

    if (error) {
        console.error('Failed to accept inquiry:', error)
        return { success: false, error: error.message }
    }

    return { success: true, inquiry: data }
}

/**
 * Reject inquiry (admin only)
 */
export async function rejectInquiry(inquiryId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { success: false, error: 'Unauthorized' }
    }

    const { data, error } = await supabase
        .from('inquiries')
        .update({
            status: 'rejected',
            admin_id: user.id
        })
        .eq('id', inquiryId)
        .select()
        .single()

    if (error) {
        console.error('Failed to reject inquiry:', error)
        return { success: false, error: error.message }
    }

    return { success: true, inquiry: data }
}

/**
 * Reply to inquiry (admin only)
 */
export async function replyToInquiry(inquiryId: string, reply: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { success: false, error: 'Unauthorized' }
    }

    const { data, error } = await supabase
        .from('inquiries')
        .update({
            status: 'answered',
            admin_reply: reply,
            admin_id: user.id,
            replied_at: new Date().toISOString()
        })
        .eq('id', inquiryId)
        .select()
        .single()

    if (error) {
        console.error('Failed to reply to inquiry:', error)
        return { success: false, error: error.message }
    }

    return { success: true, inquiry: data }
}

/**
 * Close inquiry (admin or user)
 */
export async function closeInquiry(inquiryId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { success: false, error: 'Unauthorized' }
    }

    const { data, error } = await supabase
        .from('inquiries')
        .update({ status: 'closed' })
        .eq('id', inquiryId)
        .select()
        .single()

    if (error) {
        console.error('Failed to close inquiry:', error)
        return { success: false, error: error.message }
    }

    return { success: true, inquiry: data }
}
