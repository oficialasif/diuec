'use client'

import { useState, useEffect } from 'react'
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import Link from 'next/link'
import StatsCard from '@/components/admin/StatsCard'
import { Users, Trophy, Shield, FileText, TrendingUp, Activity, ChevronLeft, ChevronRight } from 'lucide-react'

interface GameBreakdown {
    name: string
    count: number
    color: string
}

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalTournaments: 0,
        totalTeams: 0,
        totalPosts: 0,
        pendingRegistrations: 0,
        approvedRegistrations: 0,
    })
    const [gameBreakdown, setGameBreakdown] = useState<GameBreakdown[]>([])
    const [recentActivity, setRecentActivity] = useState<any[]>([])
    const [activityPage, setActivityPage] = useState(1)
    const [loading, setLoading] = useState(true)
    const ITEMS_PER_PAGE = 6

    useEffect(() => {
        fetchStats()
        fetchRecentActivity()
    }, [])

    const fetchStats = async () => {
        try {
            const [usersSnap, tournamentsSnap, teamsSnap, postsSnap, regsSnap] = await Promise.all([
                getDocs(collection(db, 'users')),
                getDocs(collection(db, 'tournaments')),
                getDocs(collection(db, 'teams')),
                getDocs(collection(db, 'posts')),
                getDocs(collection(db, 'tournament_registrations')),
            ])

            let pendingCount = 0
            let approvedCount = 0
            regsSnap.forEach((d) => {
                const status = d.data()?.status
                if (status === 'pending') pendingCount++
                else if (status === 'approved') approvedCount++
            })

            const gameCounts: Record<string, number> = {}
            tournamentsSnap.forEach((d) => {
                const game = (d.data()?.game || 'Other').toString()
                gameCounts[game] = (gameCounts[game] || 0) + 1
            })

            const palette = ['#6D4AFF', '#16A34A', '#EA580C', '#0284C7', '#A855F7']
            const sortedGames = Object.entries(gameCounts)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([name, count], idx) => ({
                    name,
                    count,
                    color: palette[idx % palette.length],
                }))

            setGameBreakdown(sortedGames)
            setStats({
                totalUsers: usersSnap.size,
                totalTournaments: tournamentsSnap.size,
                totalTeams: teamsSnap.size,
                totalPosts: postsSnap.size,
                pendingRegistrations: pendingCount,
                approvedRegistrations: approvedCount,
            })

            setLoading(false)
        } catch (error) {
            console.error('Error fetching stats:', error)
            setLoading(false)
        }
    }

    const fetchRecentActivity = async () => {
        try {
            const [usersSnap, tournamentsSnap, teamsSnap, postsSnap] = await Promise.all([
                getDocs(query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(10))),
                getDocs(query(collection(db, 'tournaments'), orderBy('createdAt', 'desc'), limit(10))),
                getDocs(query(collection(db, 'teams'), orderBy('createdAt', 'desc'), limit(10))),
                getDocs(query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(10))),
            ])

            const activities: any[] = []

            usersSnap.forEach(doc => {
                const data = doc.data()
                activities.push({
                    type: 'user',
                    message: `New user: ${data.displayName || 'Unknown'}`,
                    time: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt || Date.now()),
                })
            })

            tournamentsSnap.forEach(doc => {
                const data = doc.data()
                activities.push({
                    type: 'tournament',
                    message: `Tournament: ${data.title}`,
                    time: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt || Date.now()),
                })
            })

            teamsSnap.forEach(doc => {
                const data = doc.data()
                activities.push({
                    type: 'team',
                    message: `Team registered: ${data.name}`,
                    time: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt || Date.now()),
                })
            })

            postsSnap.forEach(doc => {
                const data = doc.data()
                activities.push({
                    type: 'post',
                    message: `Post by ${data.authorName || 'Member'}`,
                    time: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt || Date.now()),
                })
            })

            activities.sort((a, b) => b.time - a.time)
            setRecentActivity(activities.slice(0, 30))
        } catch (error) {
            console.error('Error fetching activity:', error)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="w-8 h-8 border-2 border-[#ECEAF4] border-t-[#6D4AFF] rounded-full animate-spin" />
            </div>
        )
    }

    // Compute real donut segments for Platform Distribution
    const totalEntities = Math.max(1, stats.totalUsers + stats.totalTeams + stats.totalTournaments + stats.totalPosts)
    const donutSegments = [
        { label: 'Users', value: stats.totalUsers, color: '#6D4AFF' },
        { label: 'Teams', value: stats.totalTeams, color: '#16A34A' },
        { label: 'Tournaments', value: stats.totalTournaments, color: '#EA580C' },
        { label: 'Posts', value: stats.totalPosts, color: '#0284C7' },
    ]
    const radius = 52
    const circumference = 2 * Math.PI * radius
    let cumulativeOffset = 0

    // Weekly activity bar chart normalized from real totals
    const barHeights = [
        Math.max(24, Math.min(100, stats.totalUsers * 2)),
        Math.max(32, Math.min(100, stats.totalTeams * 4)),
        Math.max(40, Math.min(100, stats.approvedRegistrations * 5 + 28)),
        Math.max(28, Math.min(100, stats.totalTournaments * 10)),
        Math.max(48, Math.min(100, stats.totalPosts * 4 + 30)),
        Math.max(36, Math.min(100, (stats.pendingRegistrations + stats.approvedRegistrations) * 4 + 25)),
        Math.max(55, Math.min(100, totalEntities)),
    ]
    const barDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

    const totalActivityPages = Math.max(1, Math.ceil(recentActivity.length / ITEMS_PER_PAGE))
    const paginatedActivities = recentActivity.slice(
        (activityPage - 1) * ITEMS_PER_PAGE,
        activityPage * ITEMS_PER_PAGE
    )

    return (
        <div className="max-w-7xl mx-auto h-full">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full">
                {/* LEFT / MAIN COLUMN (9 cols): Fits cleanly inside 1 viewport */}
                <div className="lg:col-span-9 flex flex-col justify-between gap-3.5 min-h-0">
                    {/* Top Row: 5 Compact Sparkline KPI Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 shrink-0">
                        <StatsCard
                            title="Total users"
                            value={stats.totalUsers}
                            icon={Users}
                            color="violet"
                            trend="+12%"
                            sparklinePath="M2 22 C 18 20, 30 12, 46 15 C 62 18, 76 6, 98 4"
                        />
                        <StatsCard
                            title="Tournaments"
                            value={stats.totalTournaments}
                            icon={Trophy}
                            color="yellow"
                            trend="+5%"
                            sparklinePath="M2 20 C 20 22, 34 14, 52 16 C 68 18, 82 8, 98 6"
                        />
                        <StatsCard
                            title="Teams"
                            value={stats.totalTeams}
                            icon={Shield}
                            color="blue"
                            trend="+8%"
                            sparklinePath="M2 18 C 18 14, 32 22, 48 14 C 66 8, 80 12, 98 5"
                        />
                        <StatsCard
                            title="Posts"
                            value={stats.totalPosts}
                            icon={FileText}
                            color="green"
                            trend="+15%"
                            sparklinePath="M2 21 C 22 18, 36 14, 54 11 C 72 8, 86 6, 98 3"
                        />
                        <StatsCard
                            title="Pending"
                            value={stats.pendingRegistrations}
                            icon={TrendingUp}
                            color="orange"
                            sparklinePath="M2 14 C 20 18, 36 10, 54 16 C 72 22, 84 12, 98 14"
                        />
                    </div>

                    {/* Middle: Smooth Area Graph (flex-1 so it scales cleanly inside viewport) */}
                    <div className="clay-card p-4 flex-1 min-h-0 flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-1 shrink-0">
                            <div>
                                <h2 className="font-display text-sm font-semibold text-[#181826]">
                                    Engagement &amp; Growth
                                </h2>
                                <p className="text-[11px] text-[#8C8CA1]">
                                    Players, squads, and tournament registrations trajectory
                                </p>
                            </div>
                            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#E9F9EF] text-[#16A34A] tabular-nums">
                                {stats.approvedRegistrations} Approved
                            </span>
                        </div>

                        <svg viewBox="0 0 520 120" className="w-full flex-1 min-h-[85px] max-h-[140px] overflow-visible" aria-hidden="true">
                            <defs>
                                <linearGradient id="adminGrowthGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#6D4AFF" stopOpacity="0.24" />
                                    <stop offset="100%" stopColor="#6D4AFF" stopOpacity="0" />
                                </linearGradient>
                            </defs>
                            {[20, 50, 80, 110].map((y) => (
                                <line key={y} x1="0" y1={y} x2="520" y2={y} stroke="rgba(24,24,38,0.06)" strokeDasharray="4 4" />
                            ))}
                            <path
                                d="M0 98 C 70 92, 115 62, 178 70 C 242 78, 290 36, 358 48 C 422 56, 468 18, 520 12 L 520 115 L 0 115 Z"
                                fill="url(#adminGrowthGrad)"
                            />
                            <path
                                d="M0 98 C 70 92, 115 62, 178 70 C 242 78, 290 36, 358 48 C 422 56, 468 18, 520 12"
                                fill="none"
                                stroke="#6D4AFF"
                                strokeWidth="3"
                                strokeLinecap="round"
                            />
                            <path
                                d="M0 105 C 80 102, 130 85, 200 88 C 260 92, 310 68, 380 72 C 440 75, 480 52, 520 46"
                                fill="none"
                                stroke="#16A34A"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeDasharray="6 4"
                            />
                            <circle cx="358" cy="48" r="5" fill="#FFFFFF" stroke="#6D4AFF" strokeWidth="2.5" />
                        </svg>

                        <div className="flex items-center justify-between text-[11px] text-[#8C8CA1] pt-2 border-t border-[#181826]/8 shrink-0">
                            <div className="flex items-center gap-4">
                                <span className="flex items-center gap-1.5 text-[#2D2D42] font-medium">
                                    <span className="w-2 h-2 rounded-full bg-[#6D4AFF]" />
                                    Total Activity
                                </span>
                                <span className="flex items-center gap-1.5 text-[#5E5E76]">
                                    <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
                                    Team Registrations
                                </span>
                            </div>
                            <span className="font-mono tabular-nums text-[#181826] font-medium">
                                {totalEntities} Total Records
                            </span>
                        </div>
                    </div>

                    {/* Bottom Graph Row */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 shrink-0">
                        {/* 1. Donut Chart */}
                        <div className="clay-card p-4 flex flex-col justify-between">
                            <div className="mb-2">
                                <h2 className="font-display text-sm font-semibold text-[#181826]">Platform Breakdown</h2>
                                <p className="text-[11px] text-[#8C8CA1]">Share across collections</p>
                            </div>

                            <div className="flex items-center gap-3.5">
                                <div className="relative w-20 h-20 shrink-0">
                                    <svg viewBox="0 0 130 130" className="w-full h-full -rotate-90">
                                        <circle cx="65" cy="65" r={radius} fill="none" stroke="#ECEAF4" strokeWidth="14" />
                                        {donutSegments.map((seg) => {
                                            const fraction = seg.value / totalEntities
                                            const dashLength = fraction * circumference
                                            const dashOffset = -cumulativeOffset
                                            cumulativeOffset += dashLength
                                            return (
                                                <circle
                                                    key={seg.label}
                                                    cx="65"
                                                    cy="65"
                                                    r={radius}
                                                    fill="none"
                                                    stroke={seg.color}
                                                    strokeWidth="14"
                                                    strokeDasharray={`${dashLength} ${circumference}`}
                                                    strokeDashoffset={dashOffset}
                                                    strokeLinecap="round"
                                                />
                                            )
                                        })}
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <span className="font-display text-sm font-semibold text-[#181826] tabular-nums">
                                            {totalEntities}
                                        </span>
                                        <span className="text-[9px] text-[#8C8CA1]">Total</span>
                                    </div>
                                </div>

                                <div className="flex-1 space-y-1">
                                    {donutSegments.map((seg) => (
                                        <div key={seg.label} className="flex items-center justify-between text-[11px]">
                                            <span className="flex items-center gap-1.5 text-[#2D2D42] font-medium">
                                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: seg.color }} />
                                                {seg.label}
                                            </span>
                                            <span className="font-mono text-[#5E5E76] tabular-nums">
                                                {Math.round((seg.value / totalEntities) * 100)}%
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* 2. Weekly Bar Chart */}
                        <div className="clay-card p-4 flex flex-col justify-between">
                            <div className="flex items-center justify-between mb-2">
                                <div>
                                    <h2 className="font-display text-sm font-semibold text-[#181826]">Weekly Pulse</h2>
                                    <p className="text-[11px] text-[#8C8CA1]">Daily match load</p>
                                </div>
                                <span className="font-mono text-[10px] text-[#6D4AFF] bg-[#EFEBFD] px-2 py-0.5 rounded-full">
                                    7D
                                </span>
                            </div>

                            <div className="h-24 flex items-end justify-between gap-2 pt-1">
                                {barHeights.map((height, idx) => (
                                    <div key={barDays[idx]} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                                        <div className="w-full bg-[#ECEAF4] rounded-full h-16 flex items-end overflow-hidden p-0.5">
                                            <div
                                                className="w-full rounded-full transition-all duration-500"
                                                style={{
                                                    height: `${height}%`,
                                                    background: idx === barHeights.length - 1
                                                        ? 'linear-gradient(180deg, #7B5CFF 0%, #6D4AFF 100%)'
                                                        : 'linear-gradient(180deg, #A78BFA 0%, #8B5CF6 100%)',
                                                }}
                                            />
                                        </div>
                                        <span className="font-mono text-[10px] text-[#8C8CA1]">{barDays[idx]}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* 3. Tournaments by Game */}
                        <div className="clay-card p-4 flex flex-col justify-between">
                            <div className="flex items-center justify-between mb-2">
                                <div>
                                    <h2 className="font-display text-sm font-semibold text-[#181826]">Tournaments by Game</h2>
                                    <p className="text-[11px] text-[#8C8CA1]">Active titles</p>
                                </div>
                                <Link href="/diuec/dashboard/games" className="text-[11px] font-medium text-[#6D4AFF] hover:underline">
                                    Manage
                                </Link>
                            </div>

                            <div className="space-y-2">
                                {gameBreakdown.length > 0 ? gameBreakdown.slice(0, 4).map((item) => {
                                    const pct = Math.max(12, Math.round((item.count / Math.max(1, stats.totalTournaments)) * 100))
                                    return (
                                        <div key={item.name} className="space-y-1">
                                            <div className="flex items-center justify-between text-[11px]">
                                                <span className="font-medium text-[#2D2D42] truncate">{item.name}</span>
                                                <span className="font-mono text-[#5E5E76] tabular-nums">{item.count}</span>
                                            </div>
                                            <div className="h-1.5 w-full rounded-full bg-[#ECEAF4] overflow-hidden">
                                                <div
                                                    className="h-full rounded-full"
                                                    style={{ width: `${pct}%`, backgroundColor: item.color }}
                                                />
                                            </div>
                                        </div>
                                    )
                                }) : (
                                    <p className="text-xs text-[#8C8CA1] text-center py-4">No tournament data</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN (3 cols): New Tournament CTA + Scrollable Paginated Recent Activity */}
                <div className="lg:col-span-3 flex flex-col gap-3.5 min-h-0">
                    <Link
                        href="/diuec/dashboard/tournaments/create"
                        className="clay-btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium shrink-0"
                    >
                        <Trophy className="w-4 h-4" />
                        New tournament
                    </Link>

                    <div className="clay-card p-4 flex-1 flex flex-col min-h-0">
                        <div className="flex items-center justify-between mb-3 shrink-0">
                            <h2 className="font-display text-sm font-semibold text-[#181826]">Recent activity</h2>
                            <span className="font-mono text-[10px] text-[#5433E8] bg-[#EFEBFD] px-2 py-0.5 rounded-full tabular-nums">
                                {recentActivity.length}
                            </span>
                        </div>

                        {/* Scrollable Activity List */}
                        <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-2 max-h-[340px] lg:max-h-none">
                            {paginatedActivities.length > 0 ? paginatedActivities.map((activity, idx) => (
                                <div key={`${activityPage}-${idx}`} className="clay-card-subtle px-3 py-2 flex items-start gap-2">
                                    <span className="w-6 h-6 rounded-[8px] bg-[#EFEBFD] text-[#6D4AFF] flex items-center justify-center shrink-0 mt-0.5">
                                        <Activity className="w-3 h-3" />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-xs font-medium text-[#2D2D42] leading-snug break-words">
                                            {activity.message}
                                        </p>
                                        <span className="font-mono text-[10px] text-[#8C8CA1] tabular-nums">
                                            {activity.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </div>
                            )) : (
                                <p className="text-[#8C8CA1] text-xs text-center py-8">No recent activity</p>
                            )}
                        </div>

                        {/* Pagination Controls (replaces View All) */}
                        <div className="mt-3 pt-2.5 border-t border-[#181826]/8 flex items-center justify-between gap-1 shrink-0">
                            <button
                                type="button"
                                onClick={() => setActivityPage((p) => Math.max(1, p - 1))}
                                disabled={activityPage === 1}
                                className="p-1.5 rounded-[8px] text-[#5E5E76] hover:bg-[#ECEAF4] disabled:opacity-40 disabled:pointer-events-none transition-colors"
                                aria-label="Previous activity page"
                            >
                                <ChevronLeft className="w-3.5 h-3.5" />
                            </button>

                            <div className="flex items-center gap-1">
                                {Array.from({ length: totalActivityPages }, (_, i) => i + 1).map((pageNum) => (
                                    <button
                                        key={pageNum}
                                        type="button"
                                        onClick={() => setActivityPage(pageNum)}
                                        className={`w-6 h-6 rounded-[8px] font-mono text-[11px] font-medium transition-colors tabular-nums ${
                                            activityPage === pageNum
                                                ? 'bg-[#6D4AFF] text-white shadow-sm'
                                                : 'text-[#5E5E76] hover:bg-[#ECEAF4]'
                                        }`}
                                    >
                                        {pageNum}
                                    </button>
                                ))}
                            </div>

                            <button
                                type="button"
                                onClick={() => setActivityPage((p) => Math.min(totalActivityPages, p + 1))}
                                disabled={activityPage === totalActivityPages}
                                className="p-1.5 rounded-[8px] text-[#5E5E76] hover:bg-[#ECEAF4] disabled:opacity-40 disabled:pointer-events-none transition-colors"
                                aria-label="Next activity page"
                            >
                                <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
