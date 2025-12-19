'use client'

import { useState, useEffect } from 'react'

interface MailSendFormProps {
    subscriberCount: number
}

export default function MailSendForm({ subscriberCount }: MailSendFormProps) {
    const [subject, setSubject] = useState('LOG UPDATED')
    const [message, setMessage] = useState('A new log has been recorded.')
    const [url, setUrl] = useState('')
    const [sending, setSending] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const isValidUrl = (urlString: string) => {
        try {
            new URL(urlString)
            return true
        } catch {
            return false
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setSuccess('')

        // Validation
        if (!url.trim()) {
            setError('URL is required')
            return
        }

        if (!isValidUrl(url)) {
            setError('Please enter a valid URL')
            return
        }

        if (message.length > 200) {
            setError('Message should be concise (max 200 characters)')
            return
        }

        if (subject.length > 80) {
            setError('Subject should be short (max 80 characters)')
            return
        }

        setSending(true)

        try {
            const res = await fetch('/api/mail/send', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    subject: subject.trim(),
                    message: message.trim(),
                    url: url.trim(),
                }),
            })

            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.error || 'Failed to send emails')
            }

            setSuccess(`✓ SIGNAL sent to ${data.sent} subscribers`)
            // Reset form
            setUrl('')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to send emails')
        } finally {
            setSending(false)
        }
    }

    return (
        <div className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Subject Field */}
                <div>
                    <label className="block text-xs text-accent/70 uppercase tracking-widest mb-2">
                        Subject
                    </label>
                    <input
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="w-full px-4 py-3 bg-sub-layer/30 border border-grid-line text-white font-mono focus:border-accent focus:outline-none transition"
                        placeholder="LOG UPDATED"
                        maxLength={80}
                    />
                    <div className="text-xs text-foreground/40 mt-1 font-mono">
                        {subject.length}/80
                    </div>
                </div>

                {/* Message Field */}
                <div>
                    <label className="block text-xs text-accent/70 uppercase tracking-widest mb-2">
                        Message (1 line)
                    </label>
                    <input
                        type="text"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full px-4 py-3 bg-sub-layer/30 border border-grid-line text-white font-mono focus:border-accent focus:outline-none transition"
                        placeholder="A new log has been recorded."
                        maxLength={200}
                    />
                    <div className="text-xs text-foreground/40 mt-1 font-mono">
                        {message.length}/200 · Keep it minimal
                    </div>
                </div>

                {/* URL Field */}
                <div>
                    <label className="block text-xs text-accent/70 uppercase tracking-widest mb-2">
                        URL <span className="text-red-400">*</span>
                    </label>
                    <input
                        type="text"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        className="w-full px-4 py-3 bg-sub-layer/30 border border-grid-line text-white font-mono focus:border-accent focus:outline-none transition"
                        placeholder="https://nwos.kr/logs/example"
                        required
                    />
                    {url && !isValidUrl(url) && (
                        <div className="text-xs text-red-400 mt-1">
                            Invalid URL format
                        </div>
                    )}
                </div>

                {/* Preview Section */}
                <div className="bg-sub-layer/20 border border-grid-line p-6 space-y-4">
                    <h3 className="text-xs text-accent/70 uppercase tracking-widest">
                        Email Preview
                    </h3>
                    <div className="bg-background/50 p-4 border border-grid-line/50">
                        <div className="text-xs text-foreground/60 mb-2 font-mono">
                            Subject: {subject || 'LOG UPDATED'}
                        </div>
                        <div className="border-t border-grid-line/30 pt-3 mt-2">
                            <p className="text-sm text-foreground/80 mb-3 font-mono">
                                {message || 'A new log has been recorded.'}
                            </p>
                            <p className="text-sm text-accent font-mono">
                                → {url || 'https://nwos.kr/logs/...'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Subscriber Count */}
                <div className="flex items-center justify-between text-sm">
                    <span className="text-foreground/60 font-mono">
                        Active Subscribers
                    </span>
                    <span className="text-accent font-bold font-mono">
                        {subscriberCount}
                    </span>
                </div>

                {/* Error/Success Messages */}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 px-4 py-3 text-red-400 text-sm font-mono">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="bg-green-500/10 border border-green-500/30 px-4 py-3 text-green-400 text-sm font-mono">
                        {success}
                    </div>
                )}

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={sending || !url || !isValidUrl(url)}
                    className="w-full px-6 py-3 bg-accent/10 border border-accent text-accent font-bold hover:bg-accent/20 transition hover:shadow-[0_0_15px_rgba(52,165,255,0.3)] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-accent/10 disabled:hover:shadow-none uppercase tracking-widest"
                >
                    {sending ? 'SENDING...' : `SEND_SIGNAL → ${subscriberCount}`}
                </button>
            </form>

            {/* Guidelines */}
            <div className="border-t border-grid-line/30 pt-4">
                <div className="text-xs text-foreground/40 space-y-1 font-mono">
                    <p>↳ No promotional content</p>
                    <p>↳ No emotion/gratitude language</p>
                    <p>↳ Keep message minimal: 1 line + 1 link</p>
                </div>
            </div>
        </div>
    )
}
