export default function Footer() {
    return (
        <footer className="py-12 bg-sub-layer border-t border-grid-line">
            <div className="max-w-6xl mx-auto px-6">
                <div className="space-y-8">
                    {/* Main tagline */}
                    <div className="text-center">
                        <div className="text-xs font-mono text-foreground/40 tracking-[0.2em]">
                            PUBLIC UI / PRIVATE BACKEND
                        </div>
                        <p className="text-[10px] text-foreground/20 font-mono whitespace-pre-line mt-4">
                            일부 기록은{"\n"}
                            여기에 남지 않는다
                        </p>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-grid-line"></div>

                    {/* Business Information */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left">
                        <div className="space-y-1">
                            <h3 className="text-xs font-mono text-foreground/60 tracking-wider uppercase">
                                사업자 정보
                            </h3>
                            <p className="text-sm font-mono text-foreground/40">
                                사업자등록번호: 000-00-00000
                            </p>
                            <p className="text-sm font-mono text-foreground/40">
                                상호명: 회사명
                            </p>
                        </div>

                        <div className="space-y-1">
                            <h3 className="text-xs font-mono text-foreground/60 tracking-wider uppercase">
                                이메일
                            </h3>
                            <a
                                href="mailto:contact@example.com"
                                className="text-sm font-mono text-foreground/40 hover:text-accent transition-colors"
                            >
                                contact@example.com
                            </a>
                        </div>

                        <div className="space-y-1">
                            <h3 className="text-xs font-mono text-foreground/60 tracking-wider uppercase">
                                전화번호
                            </h3>
                            <a
                                href="tel:+82-00-0000-0000"
                                className="text-sm font-mono text-foreground/40 hover:text-accent transition-colors"
                            >
                                +82-00-0000-0000
                            </a>
                        </div>
                    </div>

                    {/* Copyright */}
                    <div className="text-center pt-4 border-t border-grid-line/50">
                        <p className="text-[10px] text-foreground/20 font-mono">
                            © {new Date().getFullYear()} All rights reserved.
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
}
