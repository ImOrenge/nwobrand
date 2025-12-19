'use client';

import Link from 'next/link'
import { logout } from '@/lib/auth-actions'
import { useState, useEffect } from 'react'

interface SystemBarProps {
    session: any;
    isAdminUser: boolean;
}

export default function SystemBarClient({ session, isAdminUser }: SystemBarProps) {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Close menu on escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setIsMobileMenuOpen(false);
        };
        window.addEventListener('keydown', handleEscape);
        return () => window.removeEventListener('keydown', handleEscape);
    }, []);

    // Prevent body scroll when menu is open
    useEffect(() => {
        if (isMobileMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isMobileMenuOpen]);

    return (
        <>
            <div className="w-full h-12 md:h-14 border-b border-grid-line bg-sub-layer/50 backdrop-blur-sm flex items-center justify-between px-4 md:px-6 sticky top-0 z-50">
                <div className="flex items-center gap-2 md:gap-3 min-w-0">
                    <div className={`w-2 h-2 rounded-full animate-pulse shadow-[0_0_8px] flex-shrink-0 ${session ? 'bg-green-500 shadow-green-500' : 'bg-accent shadow-accent'}`} />
                    <span className="text-[10px] md:text-xs font-mono text-accent tracking-widest uppercase truncate">
                        {session ? `USER: ${session.user.email}` : 'Access Level: Guest'}
                    </span>
                </div>

                {/* Desktop Navigation */}
                <div className="hidden lg:flex items-center gap-4 xl:gap-6">
                    {session && (
                        <>
                            <Link href="/settings" className="text-xs font-mono text-blue-400 hover:text-blue-300 uppercase tracking-wider transition-colors">
                                [ SETTINGS ]
                            </Link>
                            <form action={logout}>
                                <button type="submit" className="text-xs font-mono text-red-400 hover:text-red-300 uppercase tracking-wider transition-colors">
                                    [ TERMINATE_SESSION ]
                                </button>
                            </form>
                        </>
                    )}
                    {!session && (
                        <div className="flex gap-4 text-xs font-mono">
                            <Link href="/login" className="text-accent hover:text-white uppercase tracking-wider transition-colors">
                                [ LOGIN ]
                            </Link>
                            <Link href="/signup" className="text-foreground/60 hover:text-white uppercase tracking-wider transition-colors">
                                [ REGISTER ]
                            </Link>
                        </div>
                    )}

                    {session && (
                        <Link href="/archive" className="text-xs font-mono text-purple-400 hover:text-purple-300 uppercase tracking-wider border-l border-grid-line pl-4 xl:pl-6 transition-colors">
                            [ ARCHIVE ]
                        </Link>
                    )}

                    {isAdminUser && (
                        <Link href="/admin" className="text-xs font-mono text-green-400 hover:text-green-300 uppercase tracking-wider border-l border-grid-line pl-4 xl:pl-6 transition-colors">
                            [ ADMIN_DASHBOARD ]
                        </Link>
                    )}

                    <div className="flex items-center gap-4 border-l border-grid-line pl-4 xl:pl-6">
                        <span className="text-[10px] font-mono text-foreground/40">
                            SECURE_V4.2
                        </span>
                        <div className="w-12 h-1 bg-grid-line overflow-hidden rounded-full">
                            <div className="h-full w-1/3 bg-accent/50 animate-[shimmer_2s_infinite_linear]" />
                        </div>
                    </div>
                </div>

                {/* Mobile Hamburger Button */}
                <button
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className="lg:hidden p-2 -mr-2 text-accent hover:text-white transition-colors touch-manipulation"
                    aria-label="Toggle menu"
                    aria-expanded={isMobileMenuOpen}
                >
                    <div className="w-6 h-5 flex flex-col justify-between">
                        <span className={`block h-0.5 w-full bg-current transition-all duration-300 ${isMobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`} />
                        <span className={`block h-0.5 w-full bg-current transition-all duration-300 ${isMobileMenuOpen ? 'opacity-0' : ''}`} />
                        <span className={`block h-0.5 w-full bg-current transition-all duration-300 ${isMobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
                    </div>
                </button>
            </div>

            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                    aria-hidden="true"
                />
            )}

            {/* Mobile Menu Panel */}
            <div
                className={`fixed top-12 md:top-14 right-0 bottom-0 w-full max-w-sm bg-sub-layer border-l border-grid-line z-50 lg:hidden transform transition-transform duration-300 ease-out ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
                    }`}
            >
                <nav className="flex flex-col h-full p-6 space-y-6 overflow-y-auto">
                    {/* Status Info */}
                    <div className="pb-6 border-b border-grid-line">
                        <div className="flex items-center gap-3 mb-2">
                            <div className={`w-2 h-2 rounded-full animate-pulse shadow-[0_0_8px] ${session ? 'bg-green-500 shadow-green-500' : 'bg-accent shadow-accent'}`} />
                            <span className="text-xs font-mono text-accent uppercase">
                                {session ? 'Authenticated' : 'Guest Mode'}
                            </span>
                        </div>
                        {session && (
                            <p className="text-xs text-foreground/60 font-mono truncate pl-5">
                                {session.user.email}
                            </p>
                        )}
                    </div>

                    {/* Navigation Links */}
                    {session && (
                        <>
                            <Link
                                href="/archive"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="flex items-center justify-between py-3 px-4 bg-purple-500/10 border border-purple-500/30 text-purple-400 hover:bg-purple-500/20 transition-colors rounded font-mono text-sm uppercase tracking-wider touch-manipulation"
                            >
                                <span>Archive</span>
                                <span>→</span>
                            </Link>
                            <Link
                                href="/settings"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="flex items-center justify-between py-3 px-4 bg-blue-500/10 border border-blue-500/30 text-blue-400 hover:bg-blue-500/20 transition-colors rounded font-mono text-sm uppercase tracking-wider touch-manipulation"
                            >
                                <span>Settings</span>
                                <span>→</span>
                            </Link>
                        </>
                    )}

                    {!session && (
                        <>
                            <Link
                                href="/login"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="flex items-center justify-between py-3 px-4 bg-accent/10 border border-accent/30 text-accent hover:bg-accent/20 transition-colors rounded font-mono text-sm uppercase tracking-wider touch-manipulation"
                            >
                                <span>Login</span>
                                <span>→</span>
                            </Link>
                            <Link
                                href="/signup"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="flex items-center justify-between py-3 px-4 border border-grid-line text-foreground/60 hover:bg-sub-layer/50 transition-colors rounded font-mono text-sm uppercase tracking-wider touch-manipulation"
                            >
                                <span>Register</span>
                                <span>→</span>
                            </Link>
                        </>
                    )}

                    {isAdminUser && (
                        <Link
                            href="/admin"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="flex items-center justify-between py-3 px-4 bg-green-500/10 border border-green-500/30 text-green-400 hover:bg-green-500/20 transition-colors rounded font-mono text-sm uppercase tracking-wider touch-manipulation"
                        >
                            <span>Admin Dashboard</span>
                            <span>→</span>
                        </Link>
                    )}

                    {/* Logout Button */}
                    {session && (
                        <div className="pt-6 border-t border-grid-line mt-auto">
                            <form action={logout}>
                                <button
                                    type="submit"
                                    className="w-full flex items-center justify-between py-3 px-4 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-colors rounded font-mono text-sm uppercase tracking-wider touch-manipulation"
                                >
                                    <span>Terminate Session</span>
                                    <span>×</span>
                                </button>
                            </form>
                        </div>
                    )}

                    {/* Version Info */}
                    <div className="pt-6 border-t border-grid-line text-center">
                        <span className="text-[10px] font-mono text-foreground/40">
                            SECURE_V4.2
                        </span>
                    </div>
                </nav>
            </div>
        </>
    );
}
