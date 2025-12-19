export default function FAQ() {
    const faqs = [
        {
            q: "Format?",
            a: "Raw text data. Structure preserved. No editorial filters.",
        },
        {
            q: "Refund policy?",
            a: "Impossible. Knowledge cannot be returned once accessed.",
        },
        {
            q: "What changes after reading?",
            a: "Nothing in the world. Everything in your perception.",
        },
    ];

    return (
        <section className="py-16 md:py-24 px-4 sm:px-6 border-b border-grid-line">
            <div className="max-w-2xl mx-auto space-y-8 md:space-y-12">
                <div className="border-l-2 border-accent pl-4 mb-6 md:mb-8">
                    <h2 className="text-lg md:text-xl font-bold tracking-tight text-white mb-3 md:mb-4">
                        FREQUENTLY_ASKED
                    </h2>
                    <p className="text-foreground/60 font-mono text-xs sm:text-sm whitespace-pre-line">
                        이 페이지는{"\n"}
                        질문을 줄이기 위해{"\n"}
                        만들어지지 않았다
                    </p>
                </div>

                <div className="space-y-6 md:space-y-8">
                    {faqs.map((faq, i) => (
                        <div key={i} className="group">
                            <div className="text-xs sm:text-sm font-mono text-accent mb-2 opacity-70 group-hover:opacity-100 transition-opacity">
                                Q: {faq.q}
                            </div>
                            <div className="text-sm sm:text-base text-foreground/80 pl-3 sm:pl-4 border-l border-grid-line group-hover:border-accent/50 transition-colors">
                                {faq.a}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
