export default function TableOfContents() {
    const fragments = [
        { id: "00", title: "접근 조건" },
        { id: "01", title: "설계는 언제나 명분을 먼저 배포한다" },
        { id: "02", title: "공간 통제는 이동이 아니라 선택을 제한한다" },
        { id: "03", title: "보이지 않는 벽의 두께" },
        { id: "04", title: "시스템의 마지막 방어기제" },
        { id: "APPENDIX", title: "삭제 요청된 문장들", special: true },
    ];

    return (
        <section className="py-24 px-6 border-b border-grid-line relative overflow-hidden">
            {/* Decorative Grid Background */}
            <div className="absolute inset-0 bg-grid opacity-20 pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="mb-16 space-y-8">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold tracking-tight text-white">
                            TABLE OF CONTENTS
                        </h2>
                        <span className="text-xs font-mono text-accent border border-accent/30 px-2 py-1 rounded bg-accent/5">
                            ENCRYPTED_LIST
                        </span>
                    </div>

                    <p className="text-foreground/60 font-mono text-sm whitespace-pre-line pl-4 border-l-2 border-accent/30">
                        아래 항목들은{"\n"}
                        요약을 거부한다{"\n\n"}
                        일부 문장은{"\n"}
                        끝까지 남지 않았다
                    </p>
                </div>

                <div className="space-y-px bg-grid-line border border-grid-line">
                    {fragments.map((fragment) => (
                        <div
                            key={fragment.id}
                            className={`group relative p-6 bg-background hover:bg-sub-layer transition-colors duration-300 flex items-baseline gap-6 ${fragment.special ? "opacity-70" : ""
                                }`}
                        >
                            <div className="w-1 h-full absolute left-0 top-0 bg-accent scale-y-0 group-hover:scale-y-100 transition-transform origin-top duration-300" />

                            <span className={`font-mono text-sm ${fragment.special ? "text-red-400" : "text-accent"}`}>
                                FRAGMENT {fragment.id}
                            </span>
                            <span className="text-lg text-foreground/80 group-hover:text-white transition-colors">
                                {fragment.title}
                            </span>

                            {/* Hover Reveal Icon */}
                            <span className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity text-accent font-mono text-xs">
                                [VIEW_META]
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
