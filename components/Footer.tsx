export default function Footer() {
    return (
        <footer className="py-8 md:py-12 bg-sub-layer border-t border-grid-line">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <div className="space-y-6 md:space-y-8">
                    {/* Main tagline */}
                    <div className="text-center">
                        <div className="text-xs font-mono text-foreground/40 tracking-[0.2em]">
                            PUBLIC UI / PRIVATE BACKEND
                        </div>
                        <p className="text-[10px] text-foreground/20 font-mono whitespace-pre-line mt-3 md:mt-4">
                            일부 기록은{"\n"}
                            여기에 남지 않는다
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
}
