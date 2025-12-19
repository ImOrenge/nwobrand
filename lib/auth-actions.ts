
'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function login(formData: FormData) {
    const supabase = await createClient()

    const email = formData.get('email') as string
    const password = formData.get('password') as string

    // Simple validation
    if (!email || !password) {
        return { error: 'Email and password are required' }
    }

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    })

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/', 'layout')
    redirect('/logs')
}

export async function signup(formData: FormData) {
    const supabase = await createClient()

    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const mailConsent = formData.get('mailConsent') === 'on'

    // Simple validation
    if (!email || !password) {
        return { error: 'Email and password are required' }
    }

    const { data, error } = await supabase.auth.signUp({
        email,
        password,
    })

    if (error) {
        return { error: error.message }
    }

    // Create mail subscription record
    if (data.user) {
        const { createMailSubscription } = await import('@/lib/mail-subscription')
        await createMailSubscription(data.user.id, email, mailConsent)
    }

    // Don't redirect here - let the UI show OTP verification screen
    // Redirect will happen after OTP verification in verifyOTP()
    return { success: true }
}

export async function logout() {
    const supabase = await createClient()
    await supabase.auth.signOut()

    revalidatePath('/', 'layout')
    redirect('/login')
}

export async function verifyOTP(email: string, token: string) {
    const supabase = await createClient()

    const { data, error } = await supabase.auth.verifyOtp({
        email,
        token,
        type: 'email',
    })

    if (error) {
        return { error: error.message }
    }

    // Activate mail subscription if user gave consent (pending -> active)
    if (data.user) {
        const { activateMailSubscription } = await import('@/lib/mail-subscription')
        await activateMailSubscription(data.user.id)
    }

    // Send ACCESS GRANTED email (transactional, sent to everyone)
    // This is a system notification, not marketing - sent regardless of mail consent
    // IMPORTANT: Wait for email to complete before returning
    try {
        const { sendAccessGrantedEmail } = await import('@/lib/resend')
        await sendAccessGrantedEmail(email)
        console.log('✅ ACCESS GRANTED email sent to:', email)
    } catch (error) {
        // Log but don't fail verification if email fails
        console.error('❌ Failed to send ACCESS GRANTED email (non-critical):', error)
    }

    revalidatePath('/', 'layout')
    // Return success - client will handle redirect after this completes
    return { success: true }
}


export async function signInWithOAuth(provider: 'google' | 'github') {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
            redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/callback`,
        },
    })

    if (data.url) {
        redirect(data.url)
    }

    if (error) {
        return { error: error.message }
    }
}
