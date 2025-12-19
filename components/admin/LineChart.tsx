'use client'

import { useState } from 'react'

interface DataPoint {
    date: string
    value: number
}

interface LineChartProps {
    data: DataPoint[]
    color?: string
    height?: number
    showTooltip?: boolean
}

export default function LineChart({
    data,
    color = '#34A5FF',
    height = 200,
    showTooltip = true,
}: LineChartProps) {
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

    const padding = { top: 20, right: 20, bottom: 30, left: 40 }
    const width = 600
    const chartWidth = width - padding.left - padding.right
    const chartHeight = height - padding.top - padding.bottom

    // Calculate scales
    const maxValue = Math.max(...data.map(d => d.value), 1)
    const minValue = Math.min(...data.map(d => d.value), 0)
    const valueRange = maxValue - minValue || 1

    const xStep = chartWidth / (data.length - 1 || 1)

    // Generate path
    const points = data.map((d, i) => {
        const x = padding.left + i * xStep
        const y = padding.top + chartHeight - ((d.value - minValue) / valueRange) * chartHeight
        return { x, y, value: d.value, date: d.date }
    })

    const linePath = points
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
        .join(' ')

    const areaPath = `${linePath} L ${points[points.length - 1].x} ${padding.top + chartHeight} L ${points[0].x} ${padding.top + chartHeight} Z`

    // Format date for display
    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr)
        return `${date.getMonth() + 1}/${date.getDate()}`
    }

    return (
        <div className="relative">
            <svg
                width="100%"
                height={height}
                viewBox={`0 0 ${width} ${height}`}
                className="border border-grid-line bg-sub-layer/20"
                preserveAspectRatio="none"
            >
                {/* Grid lines */}
                <g className="opacity-20">
                    {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                        const y = padding.top + chartHeight * (1 - ratio)
                        return (
                            <line
                                key={i}
                                x1={padding.left}
                                y1={y}
                                x2={padding.left + chartWidth}
                                y2={y}
                                stroke={color}
                                strokeWidth="1"
                                strokeDasharray="2,2"
                            />
                        )
                    })}
                </g>

                {/* Area fill */}
                <path d={areaPath} fill={color} fillOpacity="0.1" />

                {/* Line */}
                <path d={linePath} stroke={color} strokeWidth="2" fill="none" />

                {/* Data points */}
                {points.map((p, i) => (
                    <circle
                        key={i}
                        cx={p.x}
                        cy={p.y}
                        r={hoveredIndex === i ? 5 : 3}
                        fill={color}
                        className="cursor-pointer transition-all"
                        onMouseEnter={() => setHoveredIndex(i)}
                        onMouseLeave={() => setHoveredIndex(null)}
                    />
                ))}

                {/* X-axis labels */}
                {data.map((d, i) => {
                    if (i % Math.ceil(data.length / 7) === 0 || i === data.length - 1) {
                        return (
                            <text
                                key={i}
                                x={points[i].x}
                                y={height - 10}
                                textAnchor="middle"
                                className="fill-foreground/50 text-[10px] font-mono"
                            >
                                {formatDate(d.date)}
                            </text>
                        )
                    }
                    return null
                })}

                {/* Y-axis labels */}
                {[0, 0.5, 1].map((ratio, i) => {
                    const y = padding.top + chartHeight * (1 - ratio)
                    const value = Math.round(minValue + valueRange * ratio)
                    return (
                        <text
                            key={i}
                            x={padding.left - 10}
                            y={y}
                            textAnchor="end"
                            alignmentBaseline="middle"
                            className="fill-foreground/50 text-[10px] font-mono"
                        >
                            {value}
                        </text>
                    )
                })}
            </svg>

            {/* Tooltip */}
            {showTooltip && hoveredIndex !== null && (
                <div className="absolute top-2 left-2 bg-background border border-grid-line px-3 py-2 text-xs font-mono">
                    <div className="text-foreground/70">{formatDate(data[hoveredIndex].date)}</div>
                    <div className="text-white font-bold">{data[hoveredIndex].value}</div>
                </div>
            )}
        </div>
    )
}
