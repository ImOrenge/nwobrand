import GridBackground from "@/components/GridBackground";
import GridSignalEffect from "@/components/GridSignalEffect";
import SystemBar from "@/components/SystemBar";
import CopyButton from "@/components/CopyButton";

export const metadata = {
    title: "후원 안내 | Support",
    description: "이 기록은 판매되지 않는다",
};

export default function SupportPage() {
    const bankInfo = {
        bank: "농협 은행",
        account: "351-0307-4825-53",
        holder: "장민기"
    };

    return (
        <main className="min-h-screen bg-background relative overflow-hidden text-foreground">
            <GridBackground />
            <GridSignalEffect />
            <SystemBar />

            {/* System Header */}
            <section className="py-8 px-6 border-b border-grid-line">
                <div className="max-w-3xl mx-auto text-center">
                    <span className="text-xs font-mono text-foreground/30 uppercase tracking-[0.3em]">
                        SUPPORT · MAINTENANCE
                    </span>
                </div>
            </section>

            {/* 1. Hero Block — 판정 선언 */}
            <section className="relative min-h-[50vh] flex flex-col items-center justify-center text-center px-4 py-24 border-b border-grid-line">
                <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-accent/5 rounded-full blur-3xl -z-10" />
                <div className="relative z-10 max-w-3xl space-y-8">
                    <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white leading-tight">
                        이 기록은 판매되지 않는다.
                    </h1>
                    <p className="text-xl md:text-2xl text-foreground/60 font-mono leading-relaxed">
                        모든 로그는 무료로 공개되어 있다.
                        <br />
                        후원은 접근을 여는 행위가 아니다.
                    </p>
                </div>
            </section>

            {/* 2. Context Block — 후원의 정의 */}
            <section className="py-20 px-6 border-b border-grid-line bg-sub-layer/10">
                <div className="max-w-2xl mx-auto space-y-8">
                    <div className="space-y-6 text-center font-mono text-foreground/70 leading-relaxed">
                        <p>
                            후원은 대가를 요구하지 않는다.
                            <br />
                            후원으로 해제되는 잠금은 없다.
                            <br />
                            후원 여부에 따라 보이는 내용은 달라지지 않는다.
                        </p>
                        <p className="pt-4">
                            이 페이지는 결제를 유도하지 않는다.
                            <br />
                            선택만을 남긴다.
                        </p>
                    </div>
                </div>
            </section>

            {/* 3. Maintenance Block — 왜 비용이 드는가 */}
            <section className="py-20 px-6 border-b border-grid-line">
                <div className="max-w-2xl mx-auto space-y-8">
                    <div className="space-y-6 text-center font-mono text-foreground/70 leading-relaxed">
                        <p className="text-lg text-foreground/80">
                            기록은 자연적으로 유지되지 않는다.
                        </p>
                        <div className="space-y-3 text-foreground/60">
                            <p>서버 비용,</p>
                            <p>시간,</p>
                            <p>검열 리스크,</p>
                            <p>삭제되지 않기 위한 분산.</p>
                        </div>
                        <p className="pt-4 text-foreground/80">
                            이 아카이브는 자동으로 존속하지 않는다.
                        </p>
                    </div>
                </div>
            </section>

            {/* 4. Support Method Block — 후원 방식 */}
            <section className="py-24 px-6 border-b border-grid-line bg-sub-layer/10">
                <div className="max-w-2xl mx-auto space-y-12">
                    <div className="space-y-6 text-center">
                        <p className="text-lg font-mono text-foreground/70 leading-relaxed">
                            후원은 선택이다.
                            <br />
                            금액은 기준이 아니다.
                        </p>
                    </div>

                    {/* Bank Transfer Info */}
                    <div className="border border-grid-line bg-background/50 backdrop-blur-sm p-8 md:p-12 space-y-8">
                        <div className="text-center space-y-2">
                            <h2 className="text-sm font-mono text-foreground/40 uppercase tracking-widest">
                                계좌이체
                            </h2>
                        </div>

                        <div className="space-y-3 font-mono text-foreground/80">
                            <div className="flex justify-between items-center py-2 border-b border-grid-line/30">
                                <span className="text-sm text-foreground/50">은행</span>
                                <span className="text-base">{bankInfo.bank}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-grid-line/30">
                                <span className="text-sm text-foreground/50">계좌번호</span>
                                <span className="text-base">{bankInfo.account}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-grid-line/30">
                                <span className="text-sm text-foreground/50">예금주</span>
                                <span className="text-base">{bankInfo.holder}</span>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <CopyButton text={bankInfo.account} label="COPY ACCOUNT NUMBER" />

                            <div className="pt-4 text-center">
                                <p className="text-xs text-foreground/40 font-mono">
                                    No rewards. No access changes.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 5. Sealed Verdict — 마지막 판정 */}
            <section className="py-24 px-6 border-b border-grid-line">
                <div className="max-w-2xl mx-auto text-center space-y-8">
                    <p className="text-xl md:text-2xl text-foreground/70 font-mono leading-relaxed">
                        이 기록은 무료로 공개되어 있다.
                        <br />
                        다만, 방치되면 사라진다.
                    </p>
                    <div className="pt-8 border-t border-grid-line/30">
                        <p className="text-lg text-foreground/60 font-mono leading-relaxed">
                            후원은 열쇠가 아니다.
                            <br />
                            존속을 선택하는 행위다.
                        </p>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 bg-sub-layer border-t border-grid-line text-center">
                <div className="text-xs font-mono text-foreground/30 tracking-[0.2em]">
                    PUBLIC ARCHIVE / MAINTENANCE SUPPORTED
                </div>
            </footer>
        </main>
    );
}
