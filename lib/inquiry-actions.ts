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
 * Check if user is banned from creating inquiries
 */
export async function isUserBanned(userId: string) {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('inquiry_violations')
        .select('banned_until, violation_count')
        .eq('user_id', userId)
        .single()

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows found
        console.error('Error checking ban status:', error)
        return { isBanned: false, banUntil: null, violationCount: 0 }
    }

    if (!data) {
        return { isBanned: false, banUntil: null, violationCount: 0 }
    }

    const now = new Date()
    const banUntil = data.banned_until ? new Date(data.banned_until) : null

    return {
        isBanned: banUntil ? banUntil > now : false,
        banUntil: banUntil,
        violationCount: data.violation_count || 0
    }
}

/**
 * Record a violation and apply ban if needed (3 strikes)
 */
async function recordViolation(userId: string) {
    const supabase = await createClient()

    // Get current violation record
    const { data: existing } = await supabase
        .from('inquiry_violations')
        .select('*')
        .eq('user_id', userId)
        .single()

    if (existing) {
        // Increment violation count
        const newCount = (existing.violation_count || 0) + 1
        const shouldBan = newCount >= 3

        const updates: any = {
            violation_count: newCount
        }

        // Apply 24-hour ban on 3rd strike
        if (shouldBan) {
            const banUntil = new Date()
            banUntil.setHours(banUntil.getHours() + 24)
            updates.banned_until = banUntil.toISOString()
        }

        await supabase
            .from('inquiry_violations')
            .update(updates)
            .eq('user_id', userId)

        return { violationCount: newCount, banned: shouldBan }
    } else {
        // Create new violation record
        await supabase
            .from('inquiry_violations')
            .insert({
                user_id: userId,
                violation_type: 'profanity',
                violation_count: 1
            })

        return { violationCount: 1, banned: false }
    }
}

/**
 * Create new inquiry with profanity check and ban system
 * Supports both authenticated and anonymous users
 */
export async function createInquiry(title: string, message: string, anonymousEmail?: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    // For authenticated users
    if (user) {
        // Check if user is banned
        const banStatus = await isUserBanned(user.id)
        if (banStatus.isBanned && banStatus.banUntil) {
            const remainingHours = Math.ceil((banStatus.banUntil.getTime() - Date.now()) / (1000 * 60 * 60))
            return {
                success: false,
                error: `You are temporarily banned from creating inquiries. Ban expires in ${remainingHours} hour(s). Reason: Multiple profanity violations.`,
                banned: true,
                banUntil: banStatus.banUntil
            }
        }

        // Check for profanity
        const { containsProfanity, getMatchedProfanity } = await import('@/lib/profanity-filter')
        const fullText = `${title} ${message}`

        if (containsProfanity(fullText)) {
            const matchedWords = getMatchedProfanity(fullText)
            const violation = await recordViolation(user.id)

            if (violation.banned) {
                return {
                    success: false,
                    error: `Profanity detected. This is your 3rd violation. You are banned from creating inquiries for 24 hours.`,
                    profanity: true,
                    banned: true,
                    violationCount: violation.violationCount
                }
            }

            return {
                success: false,
                error: `Profanity detected: "${matchedWords.join(', ')}". Warning ${violation.violationCount}/3. After 3 violations, you will be banned for 24 hours.`,
                profanity: true,
                violationCount: violation.violationCount
            }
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
                status: 'pending',
                is_anonymous: false
            })
            .select()
            .single()

        if (error) {
            console.error('Failed to create inquiry:', error)
            return { success: false, error: error.message }
        }

        return { success: true, inquiry: data }
    }

    // For anonymous users - email is required
    if (!anonymousEmail || !anonymousEmail.includes('@')) {
        return { success: false, error: 'Valid email is required for anonymous inquiries' }
    }

    // Check for profanity for anonymous users too
    const { containsProfanity, getMatchedProfanity } = await import('@/lib/profanity-filter')
    const fullText = `${title} ${message}`

    if (containsProfanity(fullText)) {
        const matchedWords = getMatchedProfanity(fullText)
        return {
            success: false,
            error: `Profanity detected: "${matchedWords.join(', ')}". Please remove inappropriate language.`,
            profanity: true
        }
    }

    // Create anonymous inquiry (3-count limit handled on client side via localStorage)
    const { data, error } = await supabase
        .from('inquiries')
        .insert({
            user_id: null,
            user_email: anonymousEmail,
            title,
            message,
            status: 'pending',
            is_anonymous: true
        })
        .select()
        .single()

    if (error) {
        console.error('Failed to create anonymous inquiry:', error)
        return { success: false, error: error.message }
    }

    return { success: true, inquiry: data, anonymous: true }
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
