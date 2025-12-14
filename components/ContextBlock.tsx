export default function ContextBlock() {
    return (
        <section className="py-24 px-6 border-b border-grid-line bg-sub-layer/30">
            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16">
                <div className="space-y-6">
                    <h3 className="text-xs font-mono text-accent/50 uppercase tracking-widest border-b border-grid-line pb-2 mb-4">
                        Problem Sequence
                    </h3>
                    <p className="text-foreground/80 leading-relaxed font-mono whitespace-pre-line">
                        대부분의 정보는{"\n"}
                        이해하기 쉽게 가공된다{"\n\n"}
                        이해하기 쉬울수록{"\n"}
                        구조는 보이지 않는다
                    </p>
                </div>

                <div className="space-y-6">
                    <h3 className="text-xs font-mono text-accent/50 uppercase tracking-widest border-b border-grid-line pb-2 mb-4">
                        System Identity
                    </h3>
                    <p className="text-foreground leading-relaxed font-bold whitespace-pre-line">
                        이것은 주장문이 아니다{"\n\n"}
                        누군가를 설득하지도{"\n"}
                        방향을 제시하지도 않는다{"\n\n"}
                        단지{"\n"}
                        기록되지 않았던 맥락을{"\n"}
                        원형에 가깝게 남긴다
                    </p>
                </div>
            </div>
        </section>
    );
}
