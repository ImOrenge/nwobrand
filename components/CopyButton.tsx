'use client';

interface CopyButtonProps {
    text: string;
    label?: string;
}

export default function CopyButton({ text, label = "복사" }: CopyButtonProps) {
    const handleCopy = () => {
        navigator.clipboard.writeText(text);
        alert('계좌번호가 복사되었습니다');
    };

    return (
        <button
            onClick={handleCopy}
            className="w-full mt-6 px-6 py-3 border border-grid-line hover:border-accent/30 bg-background hover:bg-accent/5 text-foreground/70 hover:text-accent font-mono text-sm transition-all duration-300"
        >
            {label}
        </button>
    );
}
