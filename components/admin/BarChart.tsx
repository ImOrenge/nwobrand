'use client'

import { useState } from 'react'

interface BarDataPoint {
    label: string
    value: number
}

interface BarChartProps {
    data: BarDataPoint[]
    color?: string
    height?: number
    maxBars?: number
}

export default function BarChart({
    data,
    color = '#34A5FF',
    height = 200,
    maxBars = 10,
}: BarChartProps) {
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

    if (!data || data.length === 0) {
        return (
            <div
                className="flex items-center justify-center border border-grid-line bg-sub-layer/20"
                style={{ height }}
            >
                <p className="text-foreground/40 text-sm">데이터 없음</p>
            </div>
        )
    }

    // Limit to top N bars
    const displayData = data.slice(0, maxBars)
    const maxValue = Math.max(...displayData.map(d => d.value), 1)

    return (
        <div className="border border-grid-line bg-sub-layer/20 p-4">
            <div className="space-y-3">
                {displayData.map((item, i) => {
                    const percentage = (item.value / maxValue) * 100
                    const isHovered = hoveredIndex === i

                    // Truncate long URLs
                    const displayLabel =
                        item.label.length > 40 ? item.label.substring(0, 40) + '...' : item.label

                    return (
                        <div
                            key={i}
                            className="group"
                            onMouseEnter={() => setHoveredIndex(i)}
                            onMouseLeave={() => setHoveredIndex(null)}
                        >
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-xs text-foreground/70 font-mono truncate flex-1">
                                    {displayLabel}
                                </span>
                                <span
                                    className="text-xs font-bold font-mono ml-2"
                                    style={{ color: isHovered ? color : '#D4D4D4' }}
                                >
                                    {item.value}
                                </span>
                            </div>
                            <div className="h-6 bg-background/50 relative overflow-hidden">
                                <div
                                    className="h-full transition-all duration-500 ease-out"
                                    style={{
                                        width: `${percentage}%`,
                                        backgroundColor: color,
                                        opacity: isHovered ? 0.8 : 0.6,
                                    }}
                                >
                                    <div
                                        className="absolute inset-0"
                                        style={{
                                            background: `linear-gradient(90deg, transparent, ${color})`,
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
