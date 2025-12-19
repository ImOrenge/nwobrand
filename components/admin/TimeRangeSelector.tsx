'use client'

interface TimeRangeSelectorProps {
    selected: '7d' | '30d' | '90d'
    onChange: (range: '7d' | '30d' | '90d') => void
}

export default function TimeRangeSelector({ selected, onChange }: TimeRangeSelectorProps) {
    const ranges: Array<{ value: '7d' | '30d' | '90d'; label: string }> = [
        { value: '7d', label: '7일' },
        { value: '30d', label: '30일' },
        { value: '90d', label: '90일' },
    ]

    return (
        <div className="inline-flex border border-grid-line bg-sub-layer/30 backdrop-blur-sm">
            {ranges.map((range, i) => (
                <button
                    key={range.value}
                    onClick={() => onChange(range.value)}
                    className={`
            px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all
            ${i > 0 ? 'border-l border-grid-line' : ''}
            ${selected === range.value
                            ? 'bg-accent/20 text-accent border-accent'
                            : 'text-foreground/70 hover:text-foreground hover:bg-sub-layer/50'
                        }
          `}
                >
                    {range.label}
                </button>
            ))}
        </div>
    )
}
