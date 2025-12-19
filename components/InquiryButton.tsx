'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import InquiryModal from './InquiryModal'

export default function InquiryButton() {
    const [isOpen, setIsOpen] = useState(false)
    const [hasPending, setHasPending] = useState(false)
    const [user, setUser] = useState<any>(null)

    useEffect(() => {
        const supabase = createClient()

        // Get user
        supabase.auth.getUser().then(({ data }) => {
            setUser(data.user)
        })

        // Check for pending inquiries
        const checkPending = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            const { data } = await supabase
                .from('inquiries')
                .select('id')
                .eq('user_id', user.id)
                .eq('status', 'pending')
                .limit(1)

            setHasPending(!!data && data.length > 0)
        }

        checkPending()

        // Subscribe to inquiry changes for real-time pending status
        const channel = supabase
            .channel('user-inquiries')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'inquiries',
                    filter: `user_id=eq.${user?.id}`
                },
                () => {
                    checkPending()
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [user])

    if (!user) return null

    return (
        <>
            {/* Floating Button */}
            <button
                onClick={() => setIsOpen(true)}
                className={`fixed bottom-6 right-6 w-14 h-14 rounded-full bg-accent border-2 border-accent shadow-lg flex items-center justify-center text-white hover:scale-110 transition-transform z-50 ${hasPending ? 'animate-pulse' : ''
                    }`}
                aria-label="Open inquiry"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-6 h-6"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
                    />
                </svg>

                {hasPending && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full"></span>
                )}
            </button>

            {/* Inquiry Modal */}
            <InquiryModal
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                hasPending={hasPending}
            />
        </>
    )
}
