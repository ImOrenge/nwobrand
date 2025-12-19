interface StatsCardProps {
    title: string
    value: string | number
    subtitle?: string
    color?: 'accent' | 'green' | 'yellow' | 'purple' | 'red'
    pulse?: boolean
}

export default function StatsCard({
    title,
    value,
    subtitle,
    color = 'accent',
    pulse = false,
}: StatsCardProps) {
    const colorClasses = {
        accent: {
            text: 'text-accent',
            border: 'border-accent',
            bg: 'bg-accent/5',
            bgHover: 'group-hover:bg-accent/10',
        },
        green: {
            text: 'text-green-400',
            border: 'border-green-500',
            bg: 'bg-green-500/5',
            bgHover: 'group-hover:bg-green-500/10',
        },
        yellow: {
            text: 'text-yellow-400',
            border: 'border-yellow-500',
            bg: 'bg-yellow-500/5',
            bgHover: 'group-hover:bg-yellow-500/10',
        },
        purple: {
            text: 'text-purple-400',
            border: 'border-purple-500',
            bg: 'bg-purple-500/5',
            bgHover: 'group-hover:bg-purple-500/10',
        },
        red: {
            text: 'text-red-400',
            border: 'border-red-500',
            bg: 'bg-red-500/5',
            bgHover: 'group-hover:bg-red-500/10',
        },
    }

    const colors = colorClasses[color]

    return (
        <div className="bg-sub-layer/30 p-6 border border-grid-line backdrop-blur-sm relative group overflow-hidden">
            <div
                className={`absolute top-0 right-0 w-20 h-20 ${colors.bg} rounded-full -mr-10 -mt-10 blur-xl ${colors.bgHover} transition-colors`}
            />
            <div className="relative">
                <div className="flex items-center gap-2 mb-2">
                    <h3 className={`text-xs ${colors.text}/70 uppercase tracking-widest`}>{title}</h3>
                    {pulse && (
                        <span className="relative flex h-2 w-2">
                            <span
                                className={`animate-ping absolute inline-flex h-full w-full rounded-full ${colors.bg} opacity-75`}
                            ></span>
                            <span
                                className={`relative inline-flex rounded-full h-2 w-2 ${colors.border} border`}
                            ></span>
                        </span>
                    )}
                </div>
                <p className={`text-4xl font-bold ${colors.text} font-mono`}>{value}</p>
                {subtitle && (
                    <p className="text-xs text-foreground/50 mt-2 font-mono">{subtitle}</p>
                )}
            </div>
        </div>
    )
}
