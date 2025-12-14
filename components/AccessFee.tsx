export default function AccessFee() {
    return (
        <section className="py-32 px-6 flex flex-col items-center justify-center border-b border-grid-line bg-sub-layer/20">
            <div className="relative border border-grid-line p-12 max-w-lg w-full text-center space-y-8 backdrop-blur-sm">
                {/* Corner Accents */}
                <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-accent" />
                <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-accent" />
                <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-accent" />
                <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-accent" />

                <div>
                    <h3 className="text-sm font-mono text-foreground/40 uppercase tracking-widest mb-2">
                        Access Fee
                    </h3>
                    <div className="text-6xl font-bold text-white tracking-tighter">
                        ₩9,900
                    </div>
                </div>

                <p className="text-sm text-foreground/60 font-mono whitespace-pre-line leading-relaxed">
                    이 비용은{"\n"}
                    지식을 구매하는 대가가 아니다{"\n\n"}
                    공개 채널을 벗어나는 것에 대한{"\n"}
                    최소한의 마찰이다
                </p>

                <button className="w-full group relative flex items-center justify-center gap-3 px-8 py-4 bg-accent/10 hover:bg-accent/20 border border-accent text-accent transition-all duration-300">
                    <span className="font-mono uppercase tracking-widest text-sm font-bold">
                        Initialize Transaction
                    </span>
                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                </button>

                <div className="space-y-4 pt-8 border-t border-grid-line/50">
                    <p className="text-xs text-foreground/40 font-mono whitespace-pre-line">
                        접근은 의무가 아니다{"\n\n"}
                        불편함을 느꼈다면{"\n"}
                        이미 충분하다
                    </p>
                    <div className="text-[10px] font-mono text-foreground/20">
                        SECURE_PAYMENT_GATEWAY_V1.0 // NO_REFUNDS_AFTER_DECRYPTION
                    </div>
                </div>
            </div>
        </section>
    );
}
