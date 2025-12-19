import { Resend } from 'resend'
import LogPublished from '@/emails/LogPublished'
import Otp from '@/emails/Otp'

// Lazy-initialize Resend to avoid build-time errors
function getResendClient() {
    if (!process.env.RESEND_API_KEY) {
        throw new Error('RESEND_API_KEY is not set')
    }
    return new Resend(process.env.RESEND_API_KEY)
}

// Email addresses
const FROM_EMAIL = 'NWOS <signal@notify.nwos.kr>' // Update with your verified domain
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

/**
 * Send SIGNAL email following NWOS tone guidelines:
 * - 1 sentence + 1 link
 * - No summaries, emotions, CTAs
 * - Minimal design
 */
export async function sendSignalEmail(
    to: string,
    slug: string,
    title?: string
) {
    const url = `${SITE_URL}/logs/${slug}`

    try {
        const resend = getResendClient()
        const { data, error } = await resend.emails.send({
            from: FROM_EMAIL,
            to,
            subject: 'LOG UPDATED',
            html: `
        <div style="font-family: monospace; color: #333; max-width: 600px;">
          <p style="margin: 0 0 16px 0;">A new log has been recorded.</p>
          <p style="margin: 0;">→ <a href="${url}" style="color: #0066cc;">${url}</a></p>
        </div>
      `,
            text: `A new log has been recorded.\n\n→ ${url}`,
        })

        if (error) {
            console.error('Failed to send SIGNAL email:', error)
            return { success: false, error }
        }

        return { success: true, data }
    } catch (error) {
        console.error('Error sending SIGNAL email:', error)
        return { success: false, error }
    }
}

/**
 * Send ACCESS GRANTED email on successful OTP verification
 * Transactional email - sent regardless of mail consent
 * Following NWOS tone: no emotions, no gratitude, minimal
 */
export async function sendAccessGrantedEmail(to: string) {
    const url = `${SITE_URL}/access`

    try {
        const resend = getResendClient()
        const { data, error } = await resend.emails.send({
            from: FROM_EMAIL,
            to,
            subject: 'ACCESS: GRANTED',
            html: `
        <div style="font-family: monospace; color: #333; max-width: 600px;">
          <p style="margin: 0 0 8px 0;">VERIFIED.</p>
          <p style="margin: 0 0 16px 0;">ACCESS ENABLED.</p>
          <p style="margin: 0;">→ <a href="${url}" style="color: #0066cc;">${url}</a></p>
        </div>
      `,
            text: `VERIFIED.\n\nACCESS ENABLED.\n\n→ ${url}`,
        })

        if (error) {
            console.error('Failed to send ACCESS GRANTED email:', error)
            return { success: false, error }
        }

        return { success: true, data }
    } catch (error) {
        console.error('Error sending ACCESS GRANTED email:', error)
        return { success: false, error }
    }
}

/**
 * Send batch SIGNAL emails to multiple recipients
 */
export async function sendBatchSignalEmails(
    recipients: string[],
    slug: string,
    title?: string
) {
    const url = `${SITE_URL}/logs/${slug}`

    try {
        const emails = recipients.map(to => ({
            from: FROM_EMAIL,
            to,
            subject: 'LOG UPDATED',
            html: `
        <div style="font-family: monospace; color: #333; max-width: 600px;">
          <p style="margin: 0 0 16px 0;">A new log has been recorded.</p>
          <p style="margin: 0;">→ <a href="${url}" style="color: #0066cc;">${url}</a></p>
        </div>
      `,
            text: `A new log has been recorded.\n\n→ ${url}`,
        }))

        const resend = getResendClient()
        const { data, error } = await resend.batch.send(emails)

        if (error) {
            console.error('Failed to send batch SIGNAL emails:', error)
            return { success: false, error }
        }

        return { success: true, data }
    } catch (error) {
        console.error('Error sending batch SIGNAL emails:', error)
        return { success: false, error }
    }
}

/**
 * Send custom SIGNAL emails with custom subject, message, and URL
 * Used for manual admin sends from the mail form
 */
export async function sendCustomSignalEmails(
    recipients: string[],
    url: string,
    subject?: string,
    message?: string
) {
    const emailSubject = subject || 'LOG UPDATED'
    const emailMessage = message || 'A new log has been recorded.'

    try {
        const emails = recipients.map(to => ({
            from: FROM_EMAIL,
            to,
            subject: emailSubject,
            html: `
        <div style="font-family: monospace; color: #333; max-width: 600px;">
          <p style="margin: 0 0 16px 0;">${emailMessage}</p>
          <p style="margin: 0;">→ <a href="${url}" style="color: #0066cc;">${url}</a></p>
        </div>
      `,
            text: `${emailMessage}\n\n→ ${url}`,
        }))

        const resend = getResendClient()
        const { data, error } = await resend.batch.send(emails)

        if (error) {
            console.error('Failed to send custom SIGNAL emails:', error)
            return { success: false, error }
        }

        return { success: true, data }
    } catch (error) {
        console.error('Error sending custom SIGNAL emails:', error)
        return { success: false, error }
    }
}

/**
 * Send LOG PUBLISHED email using React Email template
 * Following NWOS tone: minimal, structured, cold
 */
export async function sendLogPublished(
    to: string,
    logTitle: string,
    logUrl: string
) {
    try {
        const resend = getResendClient()
        const { data, error } = await resend.emails.send({
            from: 'NWOS Notify <no-reply@notify.nwos.kr>',
            to,
            subject: `NWOS // LOG PUBLISHED — ${logTitle}`,
            react: LogPublished({ logTitle, ctaUrl: logUrl }),
        })

        if (error) {
            console.error('Failed to send LOG PUBLISHED email:', error)
            return { success: false, error }
        }

        return { success: true, data }
    } catch (error) {
        console.error('Error sending LOG PUBLISHED email:', error)
        return { success: false, error }
    }
}

/**
 * Send OTP verification email using React Email template
 * Simple, cold, structured - just the code and essential info
 */
export async function sendOtp(
    to: string,
    code: string,
    expiresMin = 10,
    requestIp = ''
) {
    try {
        const resend = getResendClient()
        const { data, error } = await resend.emails.send({
            from: 'NWOS Notify <no-reply@notify.nwos.kr>',
            to,
            subject: 'NWOS // ACCESS VERIFICATION',
            react: Otp({ code, expiresMin, requestIp }),
        })

        if (error) {
            console.error('Failed to send OTP email:', error)
            return { success: false, error }
        }

        return { success: true, data }
    } catch (error) {
        console.error('Error sending OTP email:', error)
        return { success: false, error }
    }
}

