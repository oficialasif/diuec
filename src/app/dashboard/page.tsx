'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/auth-context'
import { motion, AnimatePresence } from 'framer-motion'
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { Button } from '@/components/shared/ui/button'
import {
  Trophy,
  Gamepad2,
  Users,
  Bell,
  Calendar,
  Plus,
  Target,
  Swords,
  ChevronRight,
  Sparkles,
  Shield,
  ChevronDown,
  ChevronUp,
  BarChart2,
  User
} from 'lucide-react'
import Link from 'next/link'
import TeamJoinRequests from '@/components/dashboard/TeamJoinRequests'
import NewsTicker from '@/components/dashboard/NewsTicker'
import { getTeamsByUser, getRecentTeamActivity } from '@/lib/team-helpers'
import { Team } from '@/lib/models'
import Image from 'next/image'
import { getValidImageUrl } from '@/lib/utils/image'

const StatCard = ({ title, value, icon: Icon, iconBg, delay }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="clay-card clay-card-interactive p-5"
  >
    <div className="flex justify-between items-center mb-3">
      <p className="text-xs font-medium text-[#5E5E76]">{title}</p>
      <div className={`p-2.5 rounded-[12px] ${iconBg}`}>
        <Icon className="w-4 h-4" strokeWidth={1.75} />
      </div>
    </div>
    <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#181826] tabular-nums">
      {value}
    </h3>
  </motion.div>
)

const QuickAction = ({ title, icon: Icon, href, iconBg, description }: any) => (
  <Link href={href} className="block group">
    <div className="h-full clay-card clay-card-interactive p-4 flex flex-col items-center justify-center gap-2.5 text-center">
      <div className={`w-10 h-10 rounded-[12px] flex items-center justify-center ${iconBg}`}>
        <Icon className="w-5 h-5" strokeWidth={1.75} />
      </div>
      <div>
        <span className="font-semibold text-[#181826] text-sm group-hover:text-[#6D4AFF] transition-colors block">
          {title}
        </span>
        {description && (
          <span className="text-xs text-[#5E5E76] mt-0.5 block leading-tight">
            {description}
          </span>
        )}
      </div>
    </div>
  </Link>
)

const ActivityItem = ({ title, subtitle, time, icon: Icon }: any) => (
  <div className="flex items-center gap-3.5 p-3.5 hover:bg-[#FAF9FD] transition-colors border-b border-[#181826]/8 last:border-0">
    <div className="w-9 h-9 rounded-[11px] bg-[#EFEBFD] flex items-center justify-center shrink-0">
      <Icon className="w-4 h-4 text-[#6D4AFF]" />
    </div>
    <div className="flex-1 min-w-0">
      <h4 className="text-sm font-medium text-[#181826] truncate">{title}</h4>
      <p className="text-xs text-[#5E5E76] truncate">{subtitle}</p>
    </div>
    <span className="font-mono text-xs text-[#8C8CA1] whitespace-nowrap tabular-nums">{time}</span>
  </div>
)

export default function Dashboard() {
  const { user, userProfile } = useAuth()
  const [stats, setStats] = useState({ tournaments: 0, matches: 0, teams: 0 })
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [myTeams, setMyTeams] = useState<Team[]>([])
  const [teamActivities, setTeamActivities] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isTeamsExpanded, setIsTeamsExpanded] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return

      try {
        const tournamentsQuery = query(collection(db, 'tournament_registrations'), where('userId', '==', user.uid))
        const tournamentsSnap = await getDocs(tournamentsQuery)

        const teams = await getTeamsByUser(user.uid)
        setMyTeams(teams)

        if (teams.length > 0) {
          const activities = await getRecentTeamActivity(teams[0].id, 5)
          setTeamActivities(activities)
        }

        const announcementsQuery = query(
          collection(db, 'announcements'),
          orderBy('createdAt', 'desc'),
          limit(5)
        )
        const announcementsSnap = await getDocs(announcementsQuery)

        setStats({
          tournaments: tournamentsSnap.size,
          matches: 0,
          teams: teams.length
        })

        setAnnouncements(announcementsSnap.docs.map(d => ({ id: d.id, ...d.data() })))
        setLoading(false)
      } catch (error) {
        console.error("Error loading dashboard:", error)
        setLoading(false)
      }
    }

    fetchData()
  }, [user])

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning'
    if (hour < 18) return 'Good Afternoon'
    return 'Good Evening'
  }

  const tickerItems: Array<{ id: string; title: string; type: 'announcement' | 'event' }> = announcements.map(a => ({
    id: a.id,
    title: `${a.title}: ${a.content.substring(0, 50)}...`,
    type: 'announcement' as const
  }))
  if (tickerItems.length === 0) {
    tickerItems.push({ id: 'e1', title: 'Upcoming Tournament: Season 2026 Registration Open', type: 'event' })
    tickerItems.push({ id: 'e2', title: 'Verify your squad roster before tournament lock', type: 'announcement' })
  }

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#F4F3F8] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#ECEAF4] border-t-[#6D4AFF] rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F4F3F8] text-[#181826]">
      {/* News Ticker in normal flow right below sticky Navbar */}
      <div className="w-full">
        <NewsTicker items={tickerItems} />
      </div>

      <div className="px-4 md:px-8 py-8 max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 pb-4 border-b border-[#181826]/8">
          <div>
            <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#181826] mb-1 tracking-tight">
              Overview
            </h1>
            <p className="text-[#5E5E76] flex items-center gap-2 text-sm">
              <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
              {getGreeting()}, <span className="text-[#6D4AFF] font-semibold">{userProfile?.displayName?.split(' ')[0] || 'Player'}</span>
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Tournaments" value={stats.tournaments} icon={Trophy} iconBg="bg-[#FEF9C3] text-[#CA8A04]" delay={0.05} />
          <StatCard title="Matches" value={stats.matches} icon={Swords} iconBg="bg-[#FEE2E2] text-[#DC2626]" delay={0.1} />
          <StatCard title="My Teams" value={stats.teams} icon={Shield} iconBg="bg-[#EBF5FF] text-[#0284C7]" delay={0.15} />
          <StatCard title="Rank" value="#--" icon={BarChart2} iconBg="bg-[#E9F9EF] text-[#16A34A]" delay={0.2} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-2 space-y-6">
            {/* QUICK ACTIONS */}
            <div>
              <h2 className="font-display text-lg font-semibold mb-4 flex items-center gap-2 text-[#181826]">
                <Target className="w-4 h-4 text-[#6D4AFF]" />
                Quick Actions
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <QuickAction title="Find Team" description="Browse & join teams" icon={Users} href="/teams" iconBg="bg-[#EBF5FF] text-[#0284C7]" />
                <QuickAction title="Create Team" description="Start your own squad" icon={Plus} href="/teams/create" iconBg="bg-[#E9F9EF] text-[#16A34A]" />
                <QuickAction title="Brackets" description="View live brackets" icon={Trophy} href="/brackets" iconBg="bg-[#FEF9C3] text-[#CA8A04]" />
                <QuickAction title="My Matches" description="Report results" icon={Gamepad2} href="/dashboard/matches" iconBg="bg-[#FEE2E2] text-[#DC2626]" />
                <QuickAction title="Leaderboard" description="See top players" icon={BarChart2} href="/leaderboard" iconBg="bg-[#EFEBFD] text-[#6D4AFF]" />
                <QuickAction title="Profile" description="Edit your info" icon={User} href="/profile" iconBg="bg-[#ECEAF4] text-[#2D2D42]" />
              </div>
            </div>

            {/* MY TEAMS (Foldable) */}
            <div className="clay-card overflow-hidden">
              <div
                className="p-5 flex items-center justify-between cursor-pointer hover:bg-[#FAF9FD] transition-colors"
                onClick={() => setIsTeamsExpanded(!isTeamsExpanded)}
              >
                <h2 className="font-display text-lg font-semibold flex items-center gap-2 text-[#181826]">
                  <Shield className="w-4 h-4 text-[#6D4AFF]" />
                  My Teams
                  <span className="text-xs font-medium text-[#5433E8] ml-2 bg-[#EFEBFD] px-2.5 py-0.5 rounded-full tabular-nums">
                    {myTeams.length} Active
                  </span>
                </h2>
                {isTeamsExpanded ? <ChevronUp className="w-4 h-4 text-[#5E5E76]" /> : <ChevronDown className="w-4 h-4 text-[#5E5E76]" />}
              </div>

              <AnimatePresence>
                {isTeamsExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="border-t border-[#181826]/8"
                  >
                    <div className="p-5 space-y-4">
                      {myTeams.length > 0 ? (
                        myTeams.map((team) => {
                          const isCaptain = team.captainId === user?.uid
                          return (
                            <div key={team.id} className="space-y-4">
                              <Link href={`/teams/${team.id}`}>
                                <div className="clay-card-subtle p-4 hover:shadow-md transition-shadow cursor-pointer group flex items-center gap-4">
                                  <div className="relative w-12 h-12 rounded-[12px] overflow-hidden bg-[#ECEAF4] shrink-0">
                                    <Image
                                      src={getValidImageUrl(team.logo, 'avatar')}
                                      alt={team.name}
                                      fill
                                      className="object-cover"
                                    />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                      <h3 className="font-semibold text-base text-[#181826] truncate group-hover:text-[#6D4AFF] transition-colors">{team.name}</h3>
                                      {isCaptain && (
                                        <span className="bg-[#FEF9C3] text-[#CA8A04] px-2 py-0.5 rounded-full text-[10px] font-semibold">
                                          Captain
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-xs text-[#5E5E76] flex items-center gap-2.5 mt-1">
                                      <span>{team.members.length} Members</span>
                                      <span>&bull;</span>
                                      <span>{team.game}</span>
                                    </p>
                                  </div>
                                  <ChevronRight className="w-4 h-4 text-[#8C8CA1] group-hover:text-[#181826] transition-colors" />
                                </div>
                              </Link>

                              {isCaptain && (
                                <TeamJoinRequests teamId={team.id} isCaptain={isCaptain} />
                              )}
                            </div>
                          )
                        })
                      ) : (
                        <div className="text-center py-8">
                          <Shield className="w-10 h-10 mx-auto mb-3 text-[#8C8CA1]" />
                          <p className="text-[#5E5E76] text-sm mb-4">No active teams found</p>
                          <Link href="/teams/create">
                            <Button variant="outline" size="sm">Create a Team</Button>
                          </Link>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Activity Log */}
            <div className="clay-card overflow-hidden">
              <div className="p-5 border-b border-[#181826]/8 flex justify-between items-center">
                <h3 className="font-display font-semibold text-[#181826] flex items-center gap-2 text-base">
                  <Sparkles className="w-4 h-4 text-[#6D4AFF]" />
                  Activity Log
                </h3>
              </div>
              <div>
                {teamActivities.length > 0 ? teamActivities.map((activity, idx) => (
                  <ActivityItem
                    key={idx}
                    title={activity.message}
                    subtitle={activity.status ? `Status: ${activity.status}` : 'Team Activity'}
                    time={new Date(activity.time?.seconds * 1000).toLocaleDateString()}
                    icon={Users}
                  />
                )) : (
                  <>
                    <ActivityItem
                      title="Internal Scrim #42"
                      subtitle="Registered for PUBG Mobile Tournament"
                      time="2h ago"
                      icon={Trophy}
                    />
                    <ActivityItem
                      title="Welcome"
                      subtitle="Joined DIU Esports Community"
                      time="1d ago"
                      icon={Sparkles}
                    />
                  </>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-6">
            {/* Announcements */}
            <div className="clay-card p-5">
              <h2 className="font-display text-base font-semibold mb-4 flex items-center gap-2 text-[#181826]">
                <Bell className="w-4 h-4 text-[#6D4AFF]" />
                Latest Updates
              </h2>
              <div className="space-y-4">
                {announcements.slice(0, 3).map((ann) => (
                  <div key={ann.id} className="relative pl-3.5 border-l-2 border-[#6D4AFF]/30 hover:border-[#6D4AFF] transition-colors">
                    <h4 className="font-semibold text-[#181826] text-xs">{ann.title}</h4>
                    <p className="text-xs text-[#5E5E76] mt-1 line-clamp-2">{ann.content}</p>
                    <span className="font-mono text-[10px] text-[#8C8CA1] mt-1 block">
                      {new Date(ann.createdAt?.seconds * 1000).toLocaleDateString()}
                    </span>
                  </div>
                ))}
                {announcements.length === 0 && <div className="text-center text-xs text-[#8C8CA1] py-4">No updates</div>}
              </div>
            </div>

            {/* Upcoming Events Mini-Calendar */}
            <div className="clay-card p-5">
              <h2 className="font-display text-base font-semibold mb-4 flex items-center gap-2 text-[#181826]">
                <Calendar className="w-4 h-4 text-[#16A34A]" />
                Calendar
              </h2>
              <div className="space-y-3">
                {[1, 2].map((_, i) => (
                  <div key={i} className="clay-card-subtle flex gap-3 items-center p-2.5">
                    <div className="bg-[#EFEBFD] rounded-[10px] p-1.5 text-center min-w-[3rem]">
                      <span className="block text-[10px] font-semibold text-[#5433E8] uppercase">JAN</span>
                      <span className="block text-base font-bold text-[#181826] leading-none mt-0.5 tabular-nums">{10 + i}</span>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-[#181826]">Scrim Series #{45 + i}</h4>
                      <p className="text-[11px] text-[#5E5E76]">8:00 PM &bull; Valorant</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Support / Help */}
            <div className="clay-card p-5 text-center space-y-3">
              <p className="text-xs text-[#5E5E76]">Need help with registration?</p>
              <Link href="/contact" className="block">
                <Button variant="outline" size="sm" className="w-full">
                  Contact Support
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
