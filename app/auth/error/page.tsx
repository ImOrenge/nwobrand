
export default function AuthErrorPage() {
    return (
        <div className="flex h-screen w-full flex-col items-center justify-center bg-background text-foreground">
            <div className="border border-red-500/50 bg-red-500/10 p-8 text-center backdrop-blur-sm">
                <h1 className="text-2xl font-bold text-red-500 mb-4">AUTHENTICATION_FAILURE</h1>
                <p className="font-mono text-sm text-foreground/60 mb-6">Access credential verification failed.</p>
                <a href="/login" className="text-xs font-mono text-accent hover:underline">
                    RETRY_LOGIN
                </a>
            </div>
        </div>
    )
}
