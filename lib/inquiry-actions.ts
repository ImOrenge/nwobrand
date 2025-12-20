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
    ai_reply: string | null
    ai_confidence: number | null
    requires_human_review: boolean
    ai_generated_at: string | null
    ai_approved_by: string | null
}

export interface AIPrompt {
    id: string
    name: string
    display_name: string
    system_prompt: string
    is_active: boolean
    created_at: string
    updated_at: string
    created_by: string | null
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

// ==================== AI Reply Functions ====================

/**
 * Generate AI reply for an inquiry
 */
export async function generateAIReplyForInquiry(inquiryId: string, promptId?: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { success: false, error: 'Unauthorized' }
    }

    // Get the inquiry
    const { data: inquiry, error: inquiryError } = await supabase
        .from('inquiries')
        .select('*')
        .eq('id', inquiryId)
        .single()

    if (inquiryError || !inquiry) {
        return { success: false, error: 'Inquiry not found' }
    }

    // Generate AI reply
    const { generateAIReply } = await import('@/lib/ai-reply-generator')
    const result = await generateAIReply(inquiry.title, inquiry.message, promptId)

    if (result.error) {
        return { success: false, error: result.error }
    }

    // Save AI reply to database
    const { data, error } = await supabase
        .from('inquiries')
        .update({
            ai_reply: result.reply,
            ai_confidence: result.confidence,
            requires_human_review: result.requiresReview,
            ai_generated_at: new Date().toISOString()
        })
        .eq('id', inquiryId)
        .select()
        .single()

    if (error) {
        console.error('Failed to save AI reply:', error)
        return { success: false, error: error.message }
    }

    return {
        success: true,
        inquiry: data,
        aiReply: result.reply,
        confidence: result.confidence,
        requiresReview: result.requiresReview
    }
}

/**
 * Approve AI reply and use it as the final admin reply
 */
export async function approveAIReply(inquiryId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { success: false, error: 'Unauthorized' }
    }

    // Get the inquiry with AI reply
    const { data: inquiry, error: getError } = await supabase
        .from('inquiries')
        .select('*')
        .eq('id', inquiryId)
        .single()

    if (getError || !inquiry || !inquiry.ai_reply) {
        return { success: false, error: 'Inquiry or AI reply not found' }
    }

    // Approve the AI reply
    const { data, error } = await supabase
        .from('inquiries')
        .update({
            status: 'answered',
            admin_reply: inquiry.ai_reply,
            admin_id: user.id,
            ai_approved_by: user.id,
            replied_at: new Date().toISOString(),
            requires_human_review: false
        })
        .eq('id', inquiryId)
        .select()
        .single()

    if (error) {
        console.error('Failed to approve AI reply:', error)
        return { success: false, error: error.message }
    }

    return { success: true, inquiry: data }
}

/**
 * Get inquiries that need human review (have AI replies pending approval)
 */
export async function getInquiriesNeedingReview() {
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

    const { data, error } = await supabase
        .from('inquiries')
        .select('*')
        .eq('requires_human_review', true)
        .not('ai_reply', 'is', null)
        .order('ai_generated_at', { ascending: false })

    if (error) {
        console.error('Failed to get inquiries needing review:', error)
        return { error: error.message, inquiries: [] }
    }

    return { inquiries: data as Inquiry[] }
}

// ==================== AI Prompt Management Functions ====================

/**
 * Get active AI prompt
 */
export async function getActivePrompt() {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('ai_inquiry_prompts')
        .select('*')
        .eq('is_active', true)
        .single()

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows found
        console.error('Failed to get active prompt:', error)
        return { error: error.message, prompt: null }
    }

    return { prompt: data as AIPrompt | null }
}

/**
 * Get all AI prompts (admin only)
 */
export async function getAllPrompts() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Unauthorized', prompts: [] }
    }

    const { data, error } = await supabase
        .from('ai_inquiry_prompts')
        .select('*')
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Failed to get all prompts:', error)
        return { error: error.message, prompts: [] }
    }

    return { prompts: data as AIPrompt[] }
}

/**
 * Create a new AI prompt (admin only)
 */
export async function createPrompt(data: { name: string; display_name: string; system_prompt: string }) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { success: false, error: 'Unauthorized' }
    }

    const { data: prompt, error } = await supabase
        .from('ai_inquiry_prompts')
        .insert({
            name: data.name,
            display_name: data.display_name,
            system_prompt: data.system_prompt,
            is_active: false,
            created_by: user.id
        })
        .select()
        .single()

    if (error) {
        console.error('Failed to create prompt:', error)
        return { success: false, error: error.message }
    }

    return { success: true, prompt: prompt as AIPrompt }
}

/**
 * Update an AI prompt (admin only)
 */
export async function updatePrompt(id: string, data: Partial<{ name: string; display_name: string; system_prompt: string }>) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { success: false, error: 'Unauthorized' }
    }

    const { data: prompt, error } = await supabase
        .from('ai_inquiry_prompts')
        .update(data)
        .eq('id', id)
        .select()
        .single()

    if (error) {
        console.error('Failed to update prompt:', error)
        return { success: false, error: error.message }
    }

    return { success: true, prompt: prompt as AIPrompt }
}

/**
 * Delete an AI prompt (admin only)
 */
export async function deletePrompt(id: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { success: false, error: 'Unauthorized' }
    }

    const { error } = await supabase
        .from('ai_inquiry_prompts')
        .delete()
        .eq('id', id)

    if (error) {
        console.error('Failed to delete prompt:', error)
        return { success: false, error: error.message }
    }

    return { success: true }
}

/**
 * Set a prompt as active (admin only)
 * Deactivates all other prompts
 */
export async function setActivePrompt(id: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { success: false, error: 'Unauthorized' }
    }

    // First, deactivate all prompts
    await supabase
        .from('ai_inquiry_prompts')
        .update({ is_active: false })
        .neq('id', '00000000-0000-0000-0000-000000000000') // Update all rows

    // Then activate the selected prompt
    const { data: prompt, error } = await supabase
        .from('ai_inquiry_prompts')
        .update({ is_active: true })
        .eq('id', id)
        .select()
        .single()

    if (error) {
        console.error('Failed to set active prompt:', error)
        return { success: false, error: error.message }
    }

    return { success: true, prompt: prompt as AIPrompt }
}
