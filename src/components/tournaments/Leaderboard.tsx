'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Trophy, Target, TrendingUp, Award } from 'lucide-react'
import { getGlobalLeaderboard, calculateTournamentLeaderboard } from '@/lib/services/stats-services'
import Image from 'next/image'
import { getValidImageUrl } from '@/lib/utils/image'
import { LeaderboardEntry, GameType } from '@/lib/models/match-stats'

interface LeaderboardProps {
    game: GameType
    tournamentId?: string
    limit?: number
}

export default function Leaderboard({ game, tournamentId, limit = 20 }: LeaderboardProps) {
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
    const [loading, setLoading] = useState(true)
    const isFootball = game === 'EFOOTBALL' || game === 'FIFA' || (game || '').toLowerCase().includes('football')

    useEffect(() => {
        fetchLeaderboard()
    }, [game, tournamentId])

    const fetchLeaderboard = async () => {
        setLoading(true)
        try {
            let data: LeaderboardEntry[] = []

            if (tournamentId) {
                // Fetch tournament-specific leaderboard
                data = await calculateTournamentLeaderboard(tournamentId, game)
            } else {
                // Fetch global leaderboard
                data = await getGlobalLeaderboard(game, limit)
            }

            setLeaderboard(data)
        } catch (error) {
            console.error('Error loading leaderboard:', error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <Card className="p-8 clay-card border-violet-500/20">
                <div className="flex justify-center">
                    <div className="w-8 h-8 border-t-2 border-violet-500 rounded-full animate-spin" />
                </div>
            </Card>
        )
    }

    const getMedalColor = (rank: number) => {
        if (rank === 1) return 'text-yellow-400'
        if (rank === 2) return 'text-[#2D2D42]'
        if (rank === 3) return 'text-orange-600'
        return 'text-[#8C8CA1]'
    }

    return (
        <Card className="clay-card border-violet-500/20 overflow-hidden">
            {/* Header */}
            <div className="p-6 bg-gradient-to-r from-violet-900/30 to-purple-900/30 border-b border-violet-500/20">
                <h2 className="text-2xl font-bold flex items-center gap-3">
                    <Trophy className="text-yellow-500" />
                    {game} Leaderboard
                </h2>
                <p className="text-[#5E5E76] mt-1">Top teams ranked by total points</p>
            </div>

            {/* Leaderboard Table */}
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-[#FAF9FD] border-b border-violet-500/10">
                        <tr>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-[#5E5E76]">Rank</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-[#5E5E76]">Team</th>
                            <th className="px-6 py-4 text-center text-sm font-semibold text-[#5E5E76]">Matches</th>
                            <th className="px-6 py-4 text-center text-sm font-semibold text-[#5E5E76]">W/L/D</th>
                            {isFootball ? (
                                <>
                                    <th className="px-6 py-4 text-center text-sm font-semibold text-[#5E5E76]">GF</th>
                                    <th className="px-6 py-4 text-center text-sm font-semibold text-[#5E5E76]">GA</th>
                                    <th className="px-6 py-4 text-center text-sm font-semibold text-[#5E5E76]">GD</th>
                                </>
                            ) : null}
                            <th className="px-6 py-4 text-center text-sm font-semibold text-[#5E5E76]">Points</th>
                            {!isFootball && (
                                <>
                                    <th className="px-6 py-4 text-center text-sm font-semibold text-[#5E5E76]">Avg</th>
                                    <th className="px-6 py-4 text-center text-sm font-semibold text-[#5E5E76]">Win Rate</th>
                                </>
                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {leaderboard.map((entry) => (
                            <tr
                                key={entry.teamId}
                                className="border-b border-[#181826]/10 hover:bg-violet-900/10 transition-colors"
                            >
                                {/* Rank */}
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                        {entry.rank <= 3 ? (
                                            <Trophy className={`w-6 h-6 ${getMedalColor(entry.rank)}`} />
                                        ) : (
                                            <span className="w-6 text-center font-bold text-[#5E5E76]">#{entry.rank}</span>
                                        )}
                                    </div>
                                </td>

                                {/* Team */}
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="relative w-10 h-10 rounded-full overflow-hidden bg-[#ECEAF4]">
                                            <Image
                                                src={getValidImageUrl(entry.teamLogo, 'avatar')}
                                                alt={entry.teamName}
                                                fill
                                                className="object-cover"
                                            />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-[#181826]">{entry.teamName}</p>
                                            {entry.rank <= 3 && (
                                                <Badge className="bg-violet-500/20 text-[#6D4AFF] border-violet-500/30 text-xs">
                                                    Top {entry.rank}
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                </td>

                                {/* Matches */}
                                <td className="px-6 py-4 text-center">
                                    <span className="font-medium text-[#2D2D42]">{entry.matchesPlayed}</span>
                                </td>

                                {/* W/L/D */}
                                <td className="px-6 py-4">
                                    <div className="flex justify-center gap-2 text-sm">
                                        <span className="text-green-400">{entry.wins}</span>
                                        <span className="text-[#8C8CA1]">/</span>
                                        <span className="text-red-400">{entry.losses}</span>
                                        <span className="text-[#8C8CA1]">/</span>
                                        <span className="text-[#5E5E76]">{entry.draws}</span>
                                    </div>
                                </td>

                                {/* Points */}
                                <td className="px-6 py-4 text-center">
                                    <div className="flex items-center justify-center gap-2">
                                        <Target className="w-4 h-4 text-[#6D4AFF]" />
                                        <span className="font-bold text-lg text-[#6D4AFF]">{entry.totalPoints}</span>
                                    </div>
                                </td>

                                {/* Football Stats */}
                                {isFootball && (
                                    <>
                                        <td className="px-6 py-4 text-center text-[#5E5E76]">{entry.goalsFor || 0}</td>
                                        <td className="px-6 py-4 text-center text-[#5E5E76]">{entry.goalsAgainst || 0}</td>
                                        <td className="px-6 py-4 text-center font-bold text-[#2D2D42]">{entry.goalDiff || 0}</td>
                                    </>
                                )}

                                {/* Average Points + Win Rate (Non-Football) */}
                                {!isFootball && (
                                    <>
                                        <td className="px-6 py-4 text-center">
                                            <span className="text-[#5E5E76]">{entry.averagePoints.toFixed(1)}</span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <TrendingUp className={`w-4 h-4 ${entry.winRate >= 50 ? 'text-green-400' : 'text-[#5E5E76]'}`} />
                                                <span className={`font-semibold ${entry.winRate >= 50 ? 'text-green-400' : 'text-[#5E5E76]'}`}>
                                                    {entry.winRate.toFixed(1)}%
                                                </span>
                                            </div>
                                        </td>
                                    </>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {leaderboard.length === 0 && (
                <div className="p-12 text-center text-[#8C8CA1]">
                    <Trophy className="w-16 h-16 mx-auto mb-4 opacity-20" />
                    <p>No teams on the leaderboard yet</p>
                </div>
            )}
        </Card>
    )
}
