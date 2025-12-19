import Link from 'next/link'

export default function SignupCompletePage() {
    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <div className="w-full max-w-2xl space-y-8 bg-sub-layer/30 p-12 border border-grid-line backdrop-blur-sm relative overflow-hidden">
                {/* Decorative corners */}
                <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-accent" />
                <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-accent" />
                <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-accent" />
                <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-accent" />

                {/* Accent glow effect */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />

                <div className="relative text-center space-y-6">
                    {/* Main heading */}
                    <h1 className="text-4xl md:text-5xl font-bold text-white tracking-widest uppercase">
                        ACCESS: GRANTED
                    </h1>

                    {/* Status messages */}
                    <div className="space-y-3 border-y border-grid-line/30 py-6">
                        <p className="text-xl text-accent font-mono tracking-wider">
                            VERIFIED.
                        </p>
                        <p className="text-xl text-accent font-mono tracking-wider">
                            ACCESS ENABLED.
                        </p>
                    </div>

                    {/* Information text */}
                    <div className="space-y-2 text-foreground/60 font-mono text-sm">
                        <p>가입이 완료되었습니다.</p>
                        <p>비공개 로그에 접근할 수 있습니다.</p>
                    </div>

                    {/* Action button */}
                    <div className="pt-8">
                        <Link
                            href="/logs"
                            className="inline-flex items-center gap-3 px-8 py-4 bg-accent/10 border-2 border-accent text-accent font-bold hover:bg-accent/20 transition-all hover:shadow-[0_0_20px_rgba(52,165,255,0.4)] uppercase tracking-widest group"
                        >
                            <span>로그 보기</span>
                            <svg
                                className="w-5 h-5 transition-transform group-hover:translate-x-1"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                                />
                            </svg>
                        </Link>
                    </div>

                    {/* Additional info */}
                    <div className="pt-6 text-xs text-foreground/40 font-mono space-y-1">
                        <p>→ 이메일로 접근 안내를 발송했습니다</p>
                        <p>→ 설정에서 알림을 관리할 수 있습니다</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
