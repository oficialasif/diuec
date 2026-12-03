'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getActiveGames, Game } from '@/lib/game-services'
import { Trophy, Medal, Crown, Skull, ChevronDown, ChevronUp, User, Crosshair, Shield, Activity, Target, Swords, Goal, Users } from 'lucide-react'
import Image from 'next/image'
import { getValidImageUrl } from '@/lib/utils/image'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'

// ... (Types & Config remain the same, I will use ... to skip unchanged parts if possible, but replace_file_content replaces chunks)
// I will assume I need to handle imports carefully. The imports are at the top. I provided replacement for top block.

// Now logic updates. I'll split this into chunks if needed, or do one big chunk if contiguous. 
// The file is ~460 lines. Logic is scattered.
// fetchLeaderboard is at line 224.
// Podium is at 345.
// Modal render at end.
// State at 197.

// I will do 3 chunks.
// Chunk 1: Imports.
// Chunk 2: State and Fetch Logic.
// Chunk 3: Podium Render and Modal.

// Wait, replace_file_content takes StartLine/EndLine.
// Imports are lines 1-7.

// StartLine: 1, EndLine: 7
// Replacement:
/*
'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getActiveGames, Game } from '@/lib/game-services'
import { Trophy, Medal, Crown, Skull, ChevronDown, ChevronUp, User, Crosshair, Shield, Activity, Target, Swords, Goal, Users } from 'lucide-react'
import Image from 'next/image'
import { getValidImageUrl } from '@/lib/utils/image'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/shared/ui/dialog'
import { Badge } from '@/components/shared/ui/badge'
*/

// --- Types & Config ---

type LeaderboardColumn = {
    key: string
    label: string
    align?: 'left' | 'center' | 'right'
}

type GameConfig = {
    formats: string[]
    columns: LeaderboardColumn[]
    memberColumns: { key: string, label: string, icon: any }[] // New: Define what to show for members
    icon: any
}

const DEFAULT_CONFIG: GameConfig = {
    formats: ['SQUAD', 'SOLO'],
    columns: [
        { key: 'matches', label: 'Matches', align: 'center' },
        { key: 'wins', label: 'Wins', align: 'center' },
        { key: 'losses', label: 'Losses', align: 'center' },
        { key: 'points', label: 'Points', align: 'right' },
    ],
    memberColumns: [],
    icon: Trophy
}

const LEADERBOARD_CONFIG: Record<string, GameConfig> = {
    'efootball': {
        formats: ['SOLO', 'DUO'],
        columns: [
            { key: 'matches', label: 'Matches Played', align: 'center' },
            { key: 'wins', label: 'Wins', align: 'center' },
            { key: 'losses', label: 'Losses', align: 'center' },
            { key: 'goals', label: 'Goals', align: 'center' },
            { key: 'assists', label: 'Assists', align: 'center' },
            { key: 'goal_diff', label: 'Goal Difference', align: 'center' },
            { key: 'points', label: 'Points', align: 'right' },
        ],
        memberColumns: [
            { key: 'goals', label: 'Goals', icon: Goal },
            { key: 'assists', label: 'Assists', icon: Crosshair }
        ],
        icon: Goal
    },
    'freefire': {
        formats: ['SQUAD', 'SOLO'],
        columns: [
            { key: 'matches', label: 'Matches', align: 'center' },
            { key: 'wins', label: 'Wins', align: 'center' },
            { key: 'losses', label: 'Losses', align: 'center' },
            { key: 'kills', label: 'Kills', align: 'center' },
            { key: 'assists', label: 'Assists', align: 'center' },
            { key: 'damage', label: 'Damage', align: 'center' },
            { key: 'points', label: 'Points', align: 'right' },
        ],
        memberColumns: [
            { key: 'kills', label: 'Kills', icon: Skull },
            { key: 'assists', label: 'Ast', icon: Crosshair },
            { key: 'damage', label: 'Dmg', icon: Target }
        ],
        icon: Crosshair
    },
    'pubg': {
        formats: ['SQUAD', 'DUO', 'SOLO'],
        columns: [
            { key: 'matches', label: 'Matches', align: 'center' },
            { key: 'wins', label: 'Wins', align: 'center' },
            { key: 'losses', label: 'Losses', align: 'center' },
            { key: 'kills', label: 'Kills', align: 'center' },
            { key: 'assists', label: 'Assists', align: 'center' },
            { key: 'damage', label: 'Damage', align: 'center' },
            { key: 'points', label: 'Points', align: 'right' },
        ],
        memberColumns: [
            { key: 'kills', label: 'Kills', icon: Skull },
            { key: 'assists', label: 'Ast', icon: Crosshair },
            { key: 'damage', label: 'Dmg', icon: Target }
        ],
        icon: Crosshair
    },
    'valorant': {
        formats: ['5v5'],
        columns: [
            { key: 'matches', label: 'Matches', align: 'center' },
            { key: 'wins', label: 'Wins', align: 'center' },
            { key: 'losses', label: 'Losses', align: 'center' },
            { key: 'rounds_won', label: 'R Won', align: 'center' },
            { key: 'rounds_lost', label: 'R Lost', align: 'center' },
            { key: 'round_diff', label: 'R Diff', align: 'center' },
            { key: 'points', label: 'Points', align: 'right' },
        ],
        memberColumns: [
            { key: 'rating', label: 'ACS', icon: Activity },
            { key: 'kd', label: 'K/D', icon: Crosshair }
        ],
        icon: Swords
    },
    'mobilelegends': {
        formats: ['5v5'],
        columns: [
            { key: 'matches', label: 'Matches', align: 'center' },
            { key: 'wins', label: 'Wins', align: 'center' },
            { key: 'losses', label: 'Losses', align: 'center' },
            { key: 'kills', label: 'Kills', align: 'center' },
            { key: 'assists', label: 'Assists', align: 'center' },
            { key: 'kill_diff', label: 'K Diff', align: 'center' },
            { key: 'points', label: 'Points', align: 'right' },
        ],
        memberColumns: [
            { key: 'kills', label: 'Kills', icon: Skull },
            { key: 'assists', label: 'Ast', icon: Shield }
        ],
        icon: Shield
    },
    'cs2': {
        formats: ['5v5'],
        columns: [
            { key: 'matches', label: 'Matches', align: 'center' },
            { key: 'wins', label: 'Wins', align: 'center' },
            { key: 'losses', label: 'Losses', align: 'center' },
            { key: 'rounds_won', label: 'R Won', align: 'center' },
            { key: 'rounds_lost', label: 'R Lost', align: 'center' },
            { key: 'round_diff', label: 'R Diff', align: 'center' },
            { key: 'points', label: 'Points', align: 'right' },
        ],
        memberColumns: [
            { key: 'rating', label: 'Rating', icon: Activity },
            { key: 'kd', label: 'K/D', icon: Crosshair }
        ],
        icon: Target
    },
    'chess': {
        formats: ['RAPID', 'BLITZ', 'CLASSICAL'],
        columns: [
            { key: 'matches', label: 'Matches', align: 'center' },
            { key: 'wins', label: 'Wins', align: 'center' },
            { key: 'losses', label: 'Losses', align: 'center' },
            { key: 'draws', label: 'Draws', align: 'center' },
            { key: 'rating_change', label: 'Rating +/-', align: 'center' },
            { key: 'points', label: 'Total Pts', align: 'right' },
        ],
        memberColumns: [],
        icon: Activity
    },
    'fcmobile': {
        formats: ['1v1'],
        columns: [
            { key: 'matches', label: 'Matches', align: 'center' },
            { key: 'wins', label: 'Wins', align: 'center' },
            { key: 'losses', label: 'Losses', align: 'center' },
            { key: 'goals', label: 'Goals', align: 'center' },
            { key: 'assists', label: 'Assists', align: 'center' },
            { key: 'goal_diff', label: 'GD', align: 'center' },
            { key: 'points', label: 'Points', align: 'right' },
        ],
        memberColumns: [],
        icon: Goal
    }
}

// Helper to match game ID to config key
const getConfigForGame = (gameId: string): GameConfig => {
    // Robust normalization: lower case, remove all non-alphanumeric characters
    const normalizedId = gameId.toLowerCase().replace(/[^a-z0-9]/g, '');

    // Check for exact match first
    if (LEADERBOARD_CONFIG[normalizedId]) return LEADERBOARD_CONFIG[normalizedId];

    // Check if normalized ID contains the key or vice-versa
    const key = Object.keys(LEADERBOARD_CONFIG).find(k =>
        normalizedId.includes(k) || k.includes(normalizedId)
    );

    if (key) return LEADERBOARD_CONFIG[key];

    // Special aliases fallback
    if (normalizedId.includes('football') && !normalizedId.includes('manager')) return LEADERBOARD_CONFIG['efootball'];

    return DEFAULT_CONFIG;
}


// --- Mock Data Generator ---

// Mock Generator Removed



export default function LeaderboardPage() {
    const [games, setGames] = useState<Game[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedGame, setSelectedGame] = useState<Game | null>(null)
    const [selectedFormat, setSelectedFormat] = useState<string>('')
    const [leaderboardData, setLeaderboardData] = useState<any[]>([])
    const [expandedRows, setExpandedRows] = useState<number[]>([])
    const [currentConfig, setCurrentConfig] = useState<GameConfig>(DEFAULT_CONFIG)
    const [viewTeam, setViewTeam] = useState<any | null>(null) // For Modal

    useEffect(() => {
        fetchGames()
    }, [])

    useEffect(() => {
        if (selectedGame) {
            const config = getConfigForGame(selectedGame.name);
            setCurrentConfig(config);

            // Set default format if current selection is invalid for this game
            if (!config.formats.includes(selectedFormat)) {
                setSelectedFormat(config.formats[0]);
            }
        }
    }, [selectedGame])

    useEffect(() => {
        if (selectedGame && selectedFormat) {
            const fetchLeaderboard = async () => {
                try {
                    // Fetch teams for this game
                    const { collection, query, where, getDocs, orderBy, limit } = await import('firebase/firestore')
                    const { db } = await import('@/lib/firebase')

                    // Simple query: get teams for this game, sort by wins (since we don't have points yet, or calc points)
                    // Currently we only track wins/loss. 
                    const q = query(
                        collection(db, 'teams'),
                        where('game', '==', selectedGame.name.toUpperCase()), // Ensure Case matches model
                        orderBy('stats.wins', 'desc'),
                        limit(50)
                    )

                    const snapshot = await getDocs(q)
                    const data = snapshot.docs.map((doc, index) => {
                        const team = doc.data()
                        return {
                            id: doc.id,
                            rank: index + 1,
                            name: team.name,
                            logo: team.logo, // Added logo
                            isTeam: true,
                            matches: team.stats?.matchesPlayed || 0,
                            wins: team.stats?.wins || 0,
                            losses: team.stats?.losses || 0,
                            points: (team.stats?.wins || 0) * 3, // Simple points logic
                            members: team.members || []
                        }
                    })

                    setLeaderboardData(data)
                    setExpandedRows([])
                } catch (error) {
                    console.error("Error fetching leaderboard", error)
                }
            }
            fetchLeaderboard()
        }
    }, [selectedGame, selectedFormat])

    const fetchGames = async () => {
        try {
            const activeGames = await getActiveGames()
            setGames(activeGames)
            if (activeGames.length > 0) {
                const firstGame = activeGames[0];
                setSelectedGame(firstGame);
                const config = getConfigForGame(firstGame.name);
                setSelectedFormat(config.formats[0]);
            }
            setLoading(false)
        } catch (error) {
            console.error('Failed to fetch games', error)
            setLoading(false)
        }
    }

    const toggleRow = (id: number) => {
        setExpandedRows(prev =>
            prev.includes(id) ? prev.filter(rowId => rowId !== id) : [...prev, id]
        )
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F4F3F8] flex items-center justify-center">
                <div className="w-12 h-12 border-t-2 border-violet-500 rounded-full animate-spin"></div>
            </div>
        )
    }

    return (
        <div className="min-h-[calc(100vh-4rem)] bg-[#F4F3F8] text-[#181826] pt-8 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

                {/* Compact Unslopped Header + Controls */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181826] tracking-tight">
                            Leaderboard
                        </h1>
                        <p className="text-[#5E5E76] text-sm mt-1">
                            Top performers across all games and formats
                        </p>
                    </div>

                    {/* Format Sub-tabs */}
                    {currentConfig.formats.length > 0 && (
                        <div className="clay-inset p-1.5 rounded-[14px] flex items-center gap-1 self-start md:self-auto">
                            {currentConfig.formats.map((format) => (
                                <button
                                    key={format}
                                    onClick={() => setSelectedFormat(format)}
                                    className={`px-4 py-1.5 rounded-[10px] text-xs font-semibold transition-colors ${selectedFormat === format
                                        ? 'bg-white text-[#5433E8] shadow-sm'
                                        : 'text-[#5E5E76] hover:text-[#181826]'
                                        }`}
                                >
                                    {format}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Game Tabs */}
                <div className="flex flex-wrap items-center gap-2.5">
                    {games.map((game) => (
                        <button
                            key={game.id}
                            onClick={() => setSelectedGame(game)}
                            className={`px-4 py-2 rounded-[12px] text-sm font-medium transition-all flex items-center gap-2 ${selectedGame?.id === game.id
                                ? 'clay-btn-primary text-white'
                                : 'clay-btn-secondary text-[#52526B] hover:text-[#181826]'
                                }`}
                        >
                            <span>{game.displayName}</span>
                        </button>
                    ))}
                </div>

                {/* Leaderboard Table */}
                <div className="clay-card overflow-hidden">
                    {/* Top 3 Highlight */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 p-6 border-b border-[#181826]/8 bg-[#FAF9FD]">
                        {leaderboardData.slice(0, 3).map((item) => (
                            <div
                                key={item.id}
                                onClick={() => item.isTeam && setViewTeam(item)}
                                className={`relative p-5 rounded-[18px] border transition-shadow ${item.rank === 1 ? 'bg-[#FEF9C3]/45 border-[#CA8A04]/25 order-first md:order-2' :
                                    item.rank === 2 ? 'bg-white border-[#181826]/10 order-2 md:order-1' :
                                        'bg-[#FFF3E8]/55 border-[#EA580C]/20 order-3'
                                    } flex flex-col items-center text-center cursor-pointer shadow-sm hover:shadow-md`}
                            >
                                <div className="absolute -top-3">
                                    {item.rank === 1 && <Badge className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold px-3 py-1 shadow-lg shadow-yellow-500/20 border-0">1st Place</Badge>}
                                    {item.rank === 2 && <Badge className="bg-gray-300 hover:bg-gray-400 text-gray-900 font-bold px-3 py-1 shadow-lg shadow-gray-500/20 border-0">2nd Place</Badge>}
                                    {item.rank === 3 && <Badge className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-3 py-1 shadow-lg shadow-orange-500/20 border-0">3rd Place</Badge>}
                                </div>
                                <div className="w-16 h-16 rounded-full bg-[#ECEAF4] mb-3 flex items-center justify-center text-xl font-bold border-2 border-dashed border-[#181826]/10 overflow-hidden relative">
                                    {item.logo ? (
                                        <Image src={getValidImageUrl(item.logo)} alt={item.name} fill className="object-cover" />
                                    ) : (
                                        <span className="text-[#5E5E76]">{item.name.charAt(0)}</span>
                                    )}
                                </div>
                                <h3 className="text-xl font-bold text-[#181826] mb-1">{item.name}</h3>
                                <p className="text-[#6D4AFF] font-mono text-2xl font-bold">{item.points} PTS</p>
                            </div>
                        ))}
                    </div>

                    {/* Full List */}
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="clay-card text-[#5E5E76] text-sm uppercase tracking-wider">
                                    <th className="py-4 px-6 text-left w-24">Rank</th>
                                    <th className="py-4 px-6 text-left">Team/Player Name</th>
                                    {currentConfig.columns.map(col => (
                                        <th key={col.key} className={`py-4 px-6 text-${col.align || 'center'}`}>
                                            {col.label}
                                        </th>
                                    ))}
                                    <th className="py-4 px-6 w-10"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#181826]/8/50">
                                {leaderboardData.slice(3).map((item) => (
                                    <>
                                        <motion.tr
                                            key={item.id}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            onClick={() => item.isTeam && toggleRow(item.id)}
                                            className={`transition-colors group ${item.isTeam ? 'cursor-pointer hover:bg-[#ECEAF4]' : 'hover:bg-[#ECEAF4]'
                                                } ${expandedRows.includes(item.id) ? 'bg-[#ECEAF4]' : ''}`}
                                        >
                                            <td className="py-4 px-6">
                                                <span className="font-mono font-bold text-[#8C8CA1] text-lg">#{item.rank}</span>
                                            </td>
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-[#ECEAF4] flex items-center justify-center text-xs font-bold ring-1 ring-zinc-700 group-hover:ring-violet-500 transition-all overflow-hidden relative">
                                                        {item.logo ? (
                                                            <Image src={getValidImageUrl(item.logo)} alt={item.name} fill className="object-cover" />
                                                        ) : (
                                                            item.name.charAt(0)
                                                        )}
                                                    </div>
                                                    <span className="font-semibold text-[#181826] group-hover:text-[#6D4AFF] transition-colors">{item.name}</span>
                                                </div>
                                            </td>

                                            {/* Dynamic Columns Rendering */}
                                            {currentConfig.columns.map(col => (
                                                <td key={col.key} className={`py-4 px-6 text-${col.align || 'center'} ${col.key === 'points' ? 'font-bold text-[#6D4AFF] font-mono' : 'text-[#5E5E76]'}`}>
                                                    {item[col.key] !== undefined ? item[col.key] : '-'}
                                                </td>
                                            ))}

                                            <td className="py-4 px-6 text-center text-[#8C8CA1]">
                                                {item.isTeam && (
                                                    expandedRows.includes(item.id) ? <ChevronUp size={16} /> : <ChevronDown size={16} />
                                                )}
                                            </td>
                                        </motion.tr>

                                        {/* EXPANDED ROW DETAILS */}
                                        <AnimatePresence>
                                            {item.isTeam && expandedRows.includes(item.id) && (
                                                <motion.tr
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    className="clay-card overflow-hidden"
                                                >
                                                    <td colSpan={currentConfig.columns.length + 3} className="p-0">
                                                        <div className="p-6 border-b border-[#181826]/10">
                                                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                                                                {item.members.map((member: any, idx: number) => (
                                                                    <div key={idx} className="bg-[#FAF9FD] rounded-lg p-3 border border-[#181826]/10 flex items-center gap-3">
                                                                        <div className="w-10 h-10 rounded-full bg-[#ECEAF4] flex items-center justify-center relative overflow-hidden">
                                                                            {member.avatar ? (
                                                                                <Image src={getValidImageUrl(member.avatar)} alt="" fill className="object-cover" />
                                                                            ) : (
                                                                                <User size={18} className="text-[#5E5E76]" />
                                                                            )}
                                                                        </div>
                                                                        <div className="flex-1">
                                                                            <p className="font-semibold text-sm text-[#181826] mb-1">{member.displayName || member.name}</p>
                                                                            <div className="flex flex-wrap gap-2">
                                                                                <span className="text-xs bg-[#ECEAF4] px-2 py-0.5 rounded text-[#2D2D42] border border-[#181826]/10">{member.role}</span>
                                                                                {currentConfig.memberColumns.map(col => (
                                                                                    <span key={col.key} className="flex items-center gap-1 text-xs text-[#5E5E76] bg-[#ECEAF4] px-2 py-0.5 rounded border border-[#181826]/10">
                                                                                        <col.icon size={10} className="text-[#6D4AFF]" />
                                                                                        <span className="font-mono">{member[col.key]}</span>
                                                                                    </span>
                                                                                ))}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </td>
                                                </motion.tr>
                                            )}
                                        </AnimatePresence>
                                    </>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* TEAM DETAILS MODAL */}
                <Dialog open={!!viewTeam} onOpenChange={() => setViewTeam(null)}>
                    <DialogContent className="clay-card border-[#181826]/10 text-[#181826] max-w-3xl">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-[#ECEAF4] border border-[#181826]/10 overflow-hidden relative">
                                    {viewTeam?.logo ? (
                                        <Image src={getValidImageUrl(viewTeam.logo)} alt={viewTeam.name} fill className="object-cover" />
                                    ) : (
                                        <div className="flex items-center justify-center h-full w-full">{viewTeam?.name?.charAt(0)}</div>
                                    )}
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold">{viewTeam?.name}</h2>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Badge className="bg-violet-600">Rank #{viewTeam?.rank}</Badge>
                                        <span className="text-[#5E5E76] text-sm">{viewTeam?.points} Points</span>
                                    </div>
                                </div>
                            </DialogTitle>
                        </DialogHeader>
                        <div className="mt-4">
                            <h3 className="text-sm font-bold text-[#5E5E76] uppercase tracking-wider mb-4">Team Roster</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {viewTeam?.members?.map((member: any, idx: number) => (
                                    <div key={idx} className="bg-[#FAF9FD] rounded-lg p-4 border border-[#181826]/10 flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full bg-[#ECEAF4] flex items-center justify-center relative overflow-hidden">
                                            {member.avatar ? (
                                                <Image src={getValidImageUrl(member.avatar)} alt="" fill className="object-cover" />
                                            ) : (
                                                <User size={20} className="text-[#5E5E76]" />
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-bold text-[#181826]">{member.displayName || member.name}</p>
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                <span className="text-xs bg-[#ECEAF4] px-2 py-0.5 rounded text-[#6D4AFF] border border-[#181826]/10 font-mono">{member.role}</span>
                                                {/* Member Stats */}
                                                {currentConfig.memberColumns.map(col => (
                                                    <span key={col.key} className="flex items-center gap-1 text-xs text-[#5E5E76] bg-[#ECEAF4] px-2 py-0.5 rounded border border-[#181826]/10">
                                                        <col.icon size={10} className="text-[#6D4AFF]" />
                                                        <span className="font-mono">{member[col.key] || 0}</span>
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {(!viewTeam?.members || viewTeam.members.length === 0) && (
                                    <div className="col-span-2 text-center py-8 text-[#8C8CA1] italic">
                                        No members found.
                                    </div>
                                )}
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>

            </div>
        </div>
    )
}
