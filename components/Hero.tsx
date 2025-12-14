import Link from "next/link";

export default function Hero() {
    return (
        <section className="relative min-h-[70vh] flex flex-col items-center justify-center text-center px-4 py-20 border-b border-grid-line">
            {/* Background Decor */}
            <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-accent/5 rounded-full blur-3xl -z-10" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-[100px] -z-10" />

            <div className="space-y-8 max-w-4xl mx-auto">
                <h1 className="text-4xl md:text-6xl font-bold tracking-tighter leading-tight text-white whitespace-pre-line">
                    이 페이지는{"\n"}
                    설득을 위해 존재하지 않는다
                </h1>

                <p className="text-xl md:text-2xl text-foreground/60 font-mono whitespace-pre-line">
                    공개 채널에 남길 수 없는 구조가{"\n"}
                    여기까지 흘러왔다
                </p>

                <div className="pt-12">
                    <Link href="/logs" className="group relative inline-flex items-center gap-3 px-8 py-4 bg-transparent border border-accent/50 hover:border-accent text-accent transition-all duration-300 hover:shadow-[0_0_20px_rgba(52,165,255,0.3)]">
                        <span className="relative z-10 font-mono uppercase tracking-widest text-sm font-bold">
                            비공개 로그 접근
                        </span>
                        <div className="absolute inset-0 bg-accent/10 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300" />
                        <span className="relative z-10">→</span>
                    </Link>
                </div>

                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce opacity-50">
                    <div className="w-[1px] h-12 bg-gradient-to-b from-transparent via-accent to-transparent" />
                </div>
            </div>
        </section>
    );
}
