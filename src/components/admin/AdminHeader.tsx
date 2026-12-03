'use client'

import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/contexts/auth-context'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/shared/ui/avatar'
import { Button } from '@/components/shared/ui/button'
import { LogOut, Bell, UserPlus, Users, Trophy } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { getRecentActivities, formatRelativeTime, type Activity } from '@/lib/services/notification-service'
import Image from 'next/image'
import { getValidImageUrl } from '@/lib/utils/image'
import { ThemeToggle } from '@/components/shared/ThemeToggle'

export default function AdminHeader() {
    const { userProfile, signOut } = useAuth()
    const router = useRouter()
    const [showNotifications, setShowNotifications] = useState(false)
    const [activities, setActivities] = useState<Activity[]>([])
    const [loading, setLoading] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    const handleSignOut = async () => {
        await signOut()
        router.push('/diuec')
    }

    useEffect(() => {
        if (showNotifications && activities.length === 0) {
            fetchActivities()
        }
    }, [showNotifications])

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowNotifications(false)
            }
        }

        if (showNotifications) {
            document.addEventListener('mousedown', handleClickOutside)
            return () => document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [showNotifications])

    const fetchActivities = async () => {
        setLoading(true)
        const data = await getRecentActivities(15)
        setActivities(data)
        setLoading(false)
    }

    const getActivityIcon = (type: Activity['type']) => {
        switch (type) {
            case 'user_registered':
                return <UserPlus className="w-4 h-4 text-[#0EA5E9]" strokeWidth={1.75} />
            case 'team_created':
            case 'team_joined':
                return <Users className="w-4 h-4 text-[#6D4AFF]" strokeWidth={1.75} />
            case 'tournament_created':
                return <Trophy className="w-4 h-4 text-[#EA580C]" strokeWidth={1.75} />
            default:
                return <Bell className="w-4 h-4 text-[#5E5E76]" strokeWidth={1.75} />
        }
    }

    return (
        <header className="h-16 bg-[#FAF9FD]/90 backdrop-blur-md border-b border-[#181826]/10 px-6 flex items-center justify-between">
            <div className="pl-10 lg:pl-0">
                <h2 className="text-base font-semibold text-[#181826]">Administration</h2>
                <p className="text-xs text-[#8C8CA1]">Esports platform controls</p>
            </div>

            <div className="flex items-center gap-3">
                <ThemeToggle />
                {/* Notifications */}
                <div className="relative" ref={dropdownRef}>
                    <button
                        onClick={() => setShowNotifications(!showNotifications)}
                        className="relative p-2.5 clay-btn-secondary text-[#5E5E76] hover:text-[#181826]"
                        aria-label="Notifications"
                    >
                        <Bell className="w-4 h-4" strokeWidth={1.75} />
                        {activities.length > 0 && (
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#6D4AFF] rounded-full" />
                        )}
                    </button>

                    {showNotifications && (
                        <div className="absolute right-0 mt-2 w-96 clay-card z-50 overflow-hidden">
                            <div className="p-4 border-b border-[#181826]/10">
                                <h3 className="text-sm font-semibold text-[#181826]">Recent activity</h3>
                                <p className="text-xs text-[#8C8CA1] mt-0.5">Latest updates across the platform</p>
                            </div>

                            <div className="max-h-96 overflow-y-auto">
                                {loading ? (
                                    <div className="p-8 text-center">
                                        <div className="w-6 h-6 border-2 border-[#ECEAF4] border-t-[#6D4AFF] rounded-full animate-spin mx-auto" />
                                    </div>
                                ) : activities.length === 0 ? (
                                    <div className="p-8 text-center">
                                        <Bell className="w-10 h-10 text-[#8C8CA1] mx-auto mb-2" strokeWidth={1.5} />
                                        <p className="text-[#5E5E76] text-sm">No recent activity</p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-[#181826]/8">
                                        {activities.map((activity) => (
                                            <div
                                                key={activity.id}
                                                className="p-3.5 hover:bg-[#FAF9FD] transition-colors"
                                            >
                                                <div className="flex items-start gap-3">
                                                    <div className="relative w-9 h-9 rounded-full overflow-hidden bg-[#ECEAF4] shrink-0">
                                                        <Image
                                                            src={getValidImageUrl(activity.userPhoto, 'avatar')}
                                                            alt={activity.userName}
                                                            fill
                                                            className="object-cover"
                                                        />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-start gap-2">
                                                            {getActivityIcon(activity.type)}
                                                            <div className="flex-1">
                                                                <p className="text-sm text-[#181826]">
                                                                    <span className="font-medium">{activity.userName}</span>
                                                                    {' '}
                                                                    <span className="text-[#5E5E76]">{activity.message}</span>
                                                                </p>
                                                                <p className="text-xs text-[#8C8CA1] mt-0.5 tabular-nums">
                                                                    {formatRelativeTime(activity.timestamp)}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {activities.length > 0 && (
                                <div className="p-2.5 border-t border-[#181826]/10 bg-[#FAF9FD]">
                                    <button
                                        onClick={fetchActivities}
                                        className="w-full text-center text-xs font-medium text-[#6D4AFF] hover:text-[#6D4AFF] py-1"
                                    >
                                        Refresh
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Admin Profile */}
                <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-[#181826]/10">
                    <div className="text-right">
                        <p className="text-sm font-medium text-[#181826] leading-tight">{userProfile?.displayName || 'Admin'}</p>
                        <p className="text-[11px] text-[#6D4AFF] font-medium">Administrator</p>
                    </div>
                    <Avatar className="h-9 w-9">
                        <AvatarImage src={userProfile?.photoURL || ''} />
                        <AvatarFallback className="bg-[#EFEBFD] text-[#6D4AFF] text-xs font-semibold">
                            {userProfile?.displayName?.charAt(0) || 'A'}
                        </AvatarFallback>
                    </Avatar>
                </div>

                {/* Sign Out */}
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleSignOut}
                    className="text-[#DC2626] hover:text-[#DC2626] hover:bg-red-50"
                >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline">Sign out</span>
                </Button>
            </div>
        </header>
    )
}
