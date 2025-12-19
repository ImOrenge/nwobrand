import Link from "next/link";

export default function Hero() {
    return (
        <section className="relative min-h-[60vh] md:min-h-[70vh] flex flex-col items-center justify-center text-center px-4 sm:px-6 py-12 sm:py-16 md:py-20 border-b border-grid-line">
            {/* Background Decor - optimized for mobile */}
            <div className="absolute top-1/4 left-1/4 w-48 h-48 md:w-64 md:h-64 bg-accent/5 rounded-full blur-3xl -z-10" />
            <div className="absolute bottom-1/4 right-1/4 w-64 h-64 md:w-96 md:h-96 bg-accent/5 rounded-full blur-[100px] -z-10" />

            <div className="space-y-6 md:space-y-8 max-w-4xl mx-auto">
                <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold tracking-tighter leading-tight text-white whitespace-pre-line">
                    이 페이지는{"\n"}
                    설득을 위해 존재하지 않는다
                </h1>

                <p className="text-lg sm:text-xl md:text-2xl text-foreground/60 font-mono whitespace-pre-line leading-relaxed">
                    공개 채널에 남길 수 없는 구조가{"\n"}
                    여기까지 흘러왔다
                </p>
            </div>
        </section>
    );
}
