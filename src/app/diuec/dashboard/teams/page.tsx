'use client'

import { useState, useEffect } from 'react'
import { getAllTeamsAdmin, getAllJoinRequests } from '@/lib/admin-services'
import { acceptJoinRequest, rejectJoinRequest, deleteTeam } from '@/lib/services'
import { Shield, Users, CheckCircle, XCircle, Trash2 } from 'lucide-react'
import { Button } from '@/components/shared/ui/button'
import toast from 'react-hot-toast'
import Image from 'next/image'
import { getValidImageUrl } from '@/lib/utils/image'

export default function TeamsPage() {
    const [teams, setTeams] = useState<any[]>([])
    const [joinRequests, setJoinRequests] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState<'teams' | 'requests'>('teams')
    const [expandedTeams, setExpandedTeams] = useState<Set<string>>(new Set())

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        setLoading(true)
        const [teamsData, requestsData] = await Promise.all([
            getAllTeamsAdmin(),
            getAllJoinRequests()
        ])
        setTeams(teamsData)
        setJoinRequests(requestsData)
        setLoading(false)
    }

    const handleAcceptRequest = async (requestId: string) => {
        try {
            await acceptJoinRequest(requestId)
            toast.success('Request accepted')
            fetchData()
        } catch (error: any) {
            toast.error(error.message || 'Failed to accept request')
        }
    }

    const handleRejectRequest = async (requestId: string) => {
        try {
            await rejectJoinRequest(requestId)
            toast.success('Request rejected')
            fetchData()
        } catch (error: any) {
            toast.error(error.message || 'Failed to reject request')
        }
    }

    const handleDeleteTeam = async (teamId: string) => {
        try {
            await deleteTeam(teamId)
            toast.success('Team deleted successfully')
            fetchData() // Refresh list
        } catch (error: any) {
            console.error('Delete error:', error)
            toast.error(error.message || 'Failed to delete team')
        }
    }

    const toggleTeamMembers = (teamId: string) => {
        const newExpanded = new Set(expandedTeams)
        if (newExpanded.has(teamId)) {
            newExpanded.delete(teamId)
        } else {
            newExpanded.add(teamId)
        }
        setExpandedTeams(newExpanded)
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="w-8 h-8 border-t-2 border-violet-500 rounded-full animate-spin"></div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Tabs */}
            <div className="flex gap-4 border-b border-[#181826]/10">
                <button
                    onClick={() => setActiveTab('teams')}
                    className={`px-4 py-2 font-medium transition-colors border-b-2 ${activeTab === 'teams'
                        ? 'border-violet-500 text-[#181826]'
                        : 'border-transparent text-[#5E5E76] hover:text-[#181826]'
                        }`}
                >
                    All Teams ({teams.length})
                </button>
                <button
                    onClick={() => setActiveTab('requests')}
                    className={`px-4 py-2 font-medium transition-colors border-b-2 ${activeTab === 'requests'
                        ? 'border-violet-500 text-[#181826]'
                        : 'border-transparent text-[#5E5E76] hover:text-[#181826]'
                        }`}
                >
                    Join Requests ({joinRequests.length})
                </button>
            </div>

            {/* Teams Tab */}
            {activeTab === 'teams' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {teams.map((team) => {
                        const isExpanded = expandedTeams.has(team.id)
                        return (
                            <div key={team.id} className="clay-card border border-[#181826]/10 rounded-xl overflow-hidden">
                                <div className="p-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-[#ECEAF4]">
                                            <Image
                                                src={getValidImageUrl(team.logo, 'avatar')}
                                                alt={team.name}
                                                fill
                                                className="object-cover"
                                            />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-[#181826]">{team.name}</h3>
                                            <p className="text-sm text-[#5E5E76]">[{team.tag}]</p>
                                        </div>
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-[#5E5E76]">Game:</span>
                                            <span className="text-[#181826]">{team.game}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-[#5E5E76]">Members:</span>
                                            <span className="text-[#181826]">{team.members?.length || 0}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-[#5E5E76]">W/L:</span>
                                            <span className="text-[#181826]">{team.stats?.wins || 0}/{team.stats?.losses || 0}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Expandable Members Section */}
                                {isExpanded && team.members && team.members.length > 0 && (
                                    <div className="border-t border-[#181826]/10 bg-[#F4F3F8]/20 p-4">
                                        <h4 className="text-sm font-semibold text-[#5E5E76] mb-3">Team Members</h4>
                                        <div className="space-y-2">
                                            {team.members.map((member: any, idx: number) => (
                                                <div key={idx} className="flex items-center gap-3 clay-card border border-[#181826]/10 rounded-lg p-2">
                                                    <div className="relative w-8 h-8 rounded-full overflow-hidden bg-[#ECEAF4]">
                                                        <Image
                                                            src={getValidImageUrl(member.photoURL, 'avatar')}
                                                            alt={member.displayName}
                                                            fill
                                                            className="object-cover"
                                                        />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-sm font-medium text-[#181826]">{member.displayName}</p>
                                                        <p className="text-xs text-[#5E5E76] capitalize">{member.role}</p>
                                                    </div>
                                                    {member.role === 'captain' && (
                                                        <span className="px-2 py-0.5 bg-violet-600/20 text-[#6D4AFF] text-xs rounded-full">
                                                            Captain
                                                        </span>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="p-4 border-t border-[#181826]/10 flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => toggleTeamMembers(team.id)}
                                        className="flex-1"
                                    >
                                        <Users className="w-4 h-4 mr-2" />
                                        {isExpanded ? 'Hide Members' : 'View Members'}
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => {
                                            if (confirm(`Are you sure you want to delete ${team.name}? This cannot be undone.`)) {
                                                handleDeleteTeam(team.id)
                                            }
                                        }}
                                        className="bg-red-900/20 text-red-500 hover:bg-red-900/40 hover:text-red-400 border border-red-900/50"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            {/* Join Requests Tab */}
            {activeTab === 'requests' && (
                <div className="space-y-4">
                    {joinRequests.map((request) => (
                        <div key={request.id} className="clay-card border border-[#181826]/10 rounded-xl p-6">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="relative w-12 h-12 rounded-full overflow-hidden bg-[#ECEAF4]">
                                        <Image
                                            src={getValidImageUrl(request.userPhotoURL, 'avatar')}
                                            alt={request.userDisplayName}
                                            fill
                                            className="object-cover"
                                        />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-[#181826]">{request.userDisplayName}</h4>
                                        <p className="text-sm text-[#5E5E76]">wants to join {request.teamName}</p>
                                        <div className="flex items-center gap-4 mt-2 text-xs text-[#8C8CA1]">
                                            <span>Level: {request.playingLevel}</span>
                                            <span>Device: {request.deviceType}</span>
                                            <span>DIU ID: {request.diuId}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        size="sm"
                                        onClick={() => handleAcceptRequest(request.id)}
                                        className="bg-green-600 hover:bg-green-700"
                                    >
                                        <CheckCircle className="w-4 h-4 mr-1" />
                                        Accept
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="destructive"
                                        onClick={() => handleRejectRequest(request.id)}
                                    >
                                        <XCircle className="w-4 h-4 mr-1" />
                                        Reject
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))}

                    {joinRequests.length === 0 && (
                        <div className="text-center py-12 text-[#8C8CA1]">
                            No pending join requests
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
