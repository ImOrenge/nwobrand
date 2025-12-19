import { NextRequest, NextResponse } from 'next/server'
import { sendOtp } from '@/lib/resend'

/**
 * Supabase Auth Hook: Send Email
 * 
 * This endpoint is called by Supabase when an authentication email needs to be sent.
 * It intercepts the default email sending and uses our custom Resend template.
 * 
 * Supported events:
 * - signup (email confirmation with OTP)
 * - invite (user invitation)
 * - magiclink (magic link login)
 * - recovery (password reset)
 * - email_change (email change confirmation)
 * 
 * Documentation: https://supabase.com/docs/guides/auth/auth-hooks/send-email-hook
 */

export async function POST(request: NextRequest) {
    try {
        // Verify the request is from Supabase
        const authHeader = request.headers.get('authorization')
        const secret = process.env.SUPABASE_AUTH_HOOK_SECRET

        if (!secret) {
            console.error('SUPABASE_AUTH_HOOK_SECRET is not configured')
            return NextResponse.json(
                { error: 'Server configuration error' },
                { status: 500 }
            )
        }

        // Verify webhook secret
        if (authHeader !== `Bearer ${secret}`) {
            console.error('Invalid auth hook secret')
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        // Parse the webhook payload
        const payload = await request.json()
        const { user, email_data } = payload

        console.log('📧 Auth Hook triggered:', {
            type: email_data?.email_action_type,
            email: user?.email,
        })

        // Extract email details
        const emailActionType = email_data?.email_action_type
        const toEmail = user?.email
        const token = email_data?.token
        const tokenHash = email_data?.token_hash

        if (!toEmail) {
            return NextResponse.json(
                { error: 'No email address provided' },
                { status: 400 }
            )
        }

        // Handle different email types
        switch (emailActionType) {
            case 'signup':
            case 'invite':
                // Send OTP email using our custom template
                if (!token) {
                    return NextResponse.json(
                        { error: 'No token provided' },
                        { status: 400 }
                    )
                }

                // Get request IP from headers
                const requestIp = request.headers.get('x-forwarded-for') ||
                    request.headers.get('x-real-ip') || ''

                const result = await sendOtp(
                    toEmail,
                    token,
                    10, // 10 minutes expiration
                    requestIp
                )

                if (!result.success) {
                    console.error('Failed to send OTP email:', result.error)
                    return NextResponse.json(
                        { error: 'Failed to send email' },
                        { status: 500 }
                    )
                }

                console.log('✅ OTP email sent successfully to:', toEmail)
                return NextResponse.json({ success: true })

            case 'magiclink':
            case 'recovery':
            case 'email_change':
                // For now, let Supabase handle these email types
                // You can implement custom templates for these later
                console.log(`⚠️ Email type "${emailActionType}" not handled by custom template`)
                return NextResponse.json(
                    { error: 'Email type not supported' },
                    { status: 501 }
                )

            default:
                console.error('Unknown email action type:', emailActionType)
                return NextResponse.json(
                    { error: 'Unknown email type' },
                    { status: 400 }
                )
        }
    } catch (error) {
        console.error('Error in auth hook:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
