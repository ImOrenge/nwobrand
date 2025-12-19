'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function TableOfContents() {
    const [expandedItems, setExpandedItems] = useState<string[]>([]);

    const fragments = [
        {
            id: "01",
            title: "설명은 항상 먼저 삭제된다",
            subtitle: "공개 문장에는 남아 있었지만\n기록에는 포함되지 않은 구간.\n이유는 적히지 않았다."
        },
        {
            id: "02",
            title: "선택은 존재했지만, 설계는 보이지 않았다",
            subtitle: "선택지는 제공되었다.\n다만 누가 배치했는지는\n어디에도 기록되지 않았다."
        },
        {
            id: "03",
            title: "명분은 반복되지만 구조는 고정된다",
            subtitle: "같은 말이 다른 상황에서 사용되었다.\n변화는 있었지만\n배열은 유지되었다."
        },
        {
            id: "04",
            title: "말해지지 않은 단계가 항상 하나 존재한다",
            subtitle: "시작과 결과는 공개된다.\n중간 단계는\n매번 누락된다."
        },
        {
            id: "05",
            title: "자율은 선언되지만 측정된다",
            subtitle: "자유라는 단어는 등장한다.\n하지만 기록되는 것은\n다른 항목이었다."
        },
        {
            id: "06",
            title: "기술은 중립으로 불리지만 방향을 가진다",
            subtitle: "도구는 선택하지 않는다고 말해진다.\n그러나 결과는\n항상 같은 쪽을 향한다."
        },
        {
            id: "07",
            title: "문제는 해결되지 않고 관리된다",
            subtitle: "위기는 종료되었다고 발표된다.\n구조는\n해체되지 않는다."
        },
        {
            id: "08",
            title: "이 기록은 결론 없이 종료된다",
            subtitle: "설명을 덧붙일 수 있었지만\n남기지 않았다.\n의도적으로.",
            special: true
        },
    ];

    const toggleExpand = (id: string) => {
        setExpandedItems(prev =>
            prev.includes(id)
                ? prev.filter(item => item !== id)
                : [...prev, id]
        );
    };

    return (
        <section className="py-16 md:py-24 px-4 sm:px-6 border-b border-grid-line relative overflow-hidden">
            {/* Decorative Grid Background */}
            <div className="absolute inset-0 bg-grid opacity-20 pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="mb-12 md:mb-16 space-y-6 md:space-y-8">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-white">
                            TABLE OF CONTENTS
                        </h2>
                        <span className="text-xs font-mono text-accent border border-accent/30 px-2 py-1 rounded bg-accent/5 w-fit">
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
                    {fragments.map((fragment) => {
                        const isExpanded = expandedItems.includes(fragment.id);

                        return (
                            <div
                                key={fragment.id}
                                className={`group relative bg-background hover:bg-sub-layer transition-colors duration-300 ${fragment.special ? "opacity-70" : ""
                                    }`}
                            >
                                <div className="w-1 h-full absolute left-0 top-0 bg-accent scale-y-0 group-hover:scale-y-100 transition-transform origin-top duration-300" />

                                <button
                                    onClick={() => toggleExpand(fragment.id)}
                                    className="w-full p-4 md:p-6 text-left touch-manipulation min-h-[60px]"
                                >
                                    <div className="flex flex-col md:flex-row items-start gap-3 md:gap-6">
                                        {/* Header row for mobile: Fragment number and expand icon */}
                                        <div className="flex items-center justify-between w-full md:w-auto md:flex-col md:items-start">
                                            {/* Fragment Number */}
                                            <span className={`font-mono text-xs sm:text-sm flex-shrink-0 ${fragment.special ? "text-red-400" : "text-accent"}`}>
                                                FRAGMENT {fragment.id}
                                            </span>

                                            {/* Expand/Collapse Icon - Mobile */}
                                            <span
                                                className="text-accent font-mono text-xs sm:text-sm flex-shrink-0 transition-transform duration-300 min-w-[24px] flex items-center justify-center md:hidden"
                                                style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
                                            >
                                                {isExpanded ? '▲' : '▼'}
                                            </span>
                                        </div>

                                        <div className="flex-1 space-y-3 min-w-0 w-full">
                                            <span className="block text-base md:text-lg text-foreground/80 group-hover:text-white transition-colors font-medium">
                                                {fragment.title}
                                            </span>
                                            {fragment.subtitle && isExpanded && (
                                                <p className="text-sm text-foreground/50 leading-relaxed whitespace-pre-line font-mono pt-2 animate-in fade-in slide-in-from-top-2 duration-300">
                                                    {fragment.subtitle}
                                                </p>
                                            )}
                                        </div>

                                        {/* Expand/Collapse Icon - Desktop */}
                                        <span
                                            className="ml-auto text-accent font-mono text-sm flex-shrink-0 transition-transform duration-300 min-w-[24px] items-center justify-center hidden md:flex"
                                            style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
                                        >
                                            {isExpanded ? '▲' : '▼'}
                                        </span>
                                    </div>
                                </button>
                            </div>
                        );
                    })}
                </div>

                {/* Access Button */}
                <div className="pt-12 md:pt-16 flex justify-center">
                    <Link href="/logs" className="group relative inline-flex items-center gap-3 px-6 sm:px-8 py-3 sm:py-4 bg-transparent border border-accent/50 hover:border-accent text-accent transition-all duration-300 hover:shadow-[0_0_20px_rgba(52,165,255,0.3)] touch-manipulation min-h-[48px]">
                        <span className="relative z-10 font-mono uppercase tracking-widest text-xs sm:text-sm font-bold">
                            비공개 로그 접근
                        </span>
                        <div className="absolute inset-0 bg-accent/10 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300" />
                        <span className="relative z-10">→</span>
                    </Link>
                </div>
            </div>
        </section>
    );
}
