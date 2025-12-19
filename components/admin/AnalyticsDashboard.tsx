'use client'

import { useState, useEffect } from 'react'
import StatsCard from '@/components/admin/StatsCard'
import LineChart from '@/components/admin/LineChart'
import BarChart from '@/components/admin/BarChart'
import TimeRangeSelector from '@/components/admin/TimeRangeSelector'
import { formatDuration } from '@/lib/analytics/format'

interface AnalyticsData {
    stats: {
        totalUsers: number
        activeToday: number
        activeThisWeek: number
        activeThisMonth: number
        totalSessions: number
        avgSessionDuration: number
        totalPageViews: number
    }
    realtime: {
        activeSessions: number
        activeUsers: number
        topPages: Array<{ url: string; count: number }>
    }
    charts: {
        visitors: Array<{ date: string; value: number }>
        pageviews: Array<{ date: string; value: number }>
        duration: Array<{ date: string; value: number }>
    }
}

export default function AnalyticsDashboard() {
    const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('7d')
    const [data, setData] = useState<AnalyticsData | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchData() {
            setLoading(true)
            try {
                const [statsRes, realtimeRes, visitorsRes, pageviewsRes, durationRes] =
                    await Promise.all([
                        fetch('/api/admin/analytics/stats'),
                        fetch('/api/admin/analytics/realtime'),
                        fetch(`/api/admin/analytics/charts?type=visitors&range=${timeRange}`),
                        fetch(`/api/admin/analytics/charts?type=pageviews&range=${timeRange}`),
                        fetch(`/api/admin/analytics/charts?type=duration&range=${timeRange}`),
                    ])

                const [stats, realtime, visitors, pageviews, duration] = await Promise.all([
                    statsRes.json(),
                    realtimeRes.json(),
                    visitorsRes.json(),
                    pageviewsRes.json(),
                    durationRes.json(),
                ])

                setData({
                    stats: stats.data,
                    realtime: realtime.data,
                    charts: {
                        visitors: visitors.data,
                        pageviews: pageviews.data,
                        duration: duration.data,
                    },
                })
            } catch (error) {
                console.error('Error fetching analytics data:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [timeRange])

    if (loading || !data) {
        return (
            <div className="space-y-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-white tracking-widest">ANALYTICS_LOADING</h1>
                    <div className="text-xs text-foreground/40 font-mono">
                        {new Date().toISOString()}
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map(i => (
                        <div
                            key={i}
                            className="bg-sub-layer/30 p-6 border border-grid-line h-32 animate-pulse"
                        />
                    ))}
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-white tracking-widest">ANALYTICS_OVERVIEW</h1>
                <div className="text-xs text-foreground/40 font-mono">
                    {new Date().toISOString()}
                </div>
            </div>

            {/* Real-time Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatsCard
                    title="사이트 가입자"
                    value={data.stats.totalUsers}
                    subtitle="Total Registered Users"
                    color="accent"
                />
                <StatsCard
                    title="오늘 활성 사용자"
                    value={data.stats.activeToday}
                    subtitle="Active Today"
                    color="green"
                />
                <StatsCard
                    title="실시간 접속자"
                    value={data.realtime.activeUsers}
                    subtitle="Online Now"
                    color="purple"
                    pulse
                />
                <StatsCard
                    title="평균 체류시간"
                    value={formatDuration(data.stats.avgSessionDuration)}
                    subtitle="Avg Session Duration"
                    color="yellow"
                />
            </div>

            {/* Additional Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatsCard
                    title="이번 주 활성"
                    value={data.stats.activeThisWeek}
                    subtitle="Active This Week"
                    color="accent"
                />
                <StatsCard
                    title="총 페이지뷰"
                    value={data.stats.totalPageViews}
                    subtitle="Total Page Views"
                    color="green"
                />
                <StatsCard
                    title="총 세션"
                    value={data.stats.totalSessions}
                    subtitle="Total Sessions"
                    color="purple"
                />
            </div>

            {/* Charts Section */}
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-white tracking-widest">TRAFFIC_ANALYTICS</h2>
                    <TimeRangeSelector selected={timeRange} onChange={setTimeRange} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Visitors Chart */}
                    <div>
                        <h3 className="text-sm text-accent/70 uppercase tracking-widest mb-3 font-mono">
                            방문자 추이
                        </h3>
                        <LineChart data={data.charts.visitors} color="#34A5FF" height={250} />
                    </div>

                    {/* Page Views Chart */}
                    <div>
                        <h3 className="text-sm text-green-500/70 uppercase tracking-widest mb-3 font-mono">
                            페이지뷰 추이
                        </h3>
                        <LineChart data={data.charts.pageviews} color="#4ADE80" height={250} />
                    </div>
                </div>

                {/* Session Duration Chart */}
                <div>
                    <h3 className="text-sm text-yellow-500/70 uppercase tracking-widest mb-3 font-mono">
                        평균 체류시간 추이 (초)
                    </h3>
                    <LineChart data={data.charts.duration} color="#FBBF24" height={250} />
                </div>

                {/* Top Pages */}
                {data.realtime.topPages.length > 0 && (
                    <div>
                        <h3 className="text-sm text-purple-500/70 uppercase tracking-widest mb-3 font-mono">
                            현재 인기 페이지
                        </h3>
                        <BarChart
                            data={data.realtime.topPages.map(page => ({
                                label: page.url,
                                value: page.count
                            }))}
                            color="#A78BFA"
                            height={300}
                        />
                    </div>
                )}
            </div>
        </div>
    )
}
