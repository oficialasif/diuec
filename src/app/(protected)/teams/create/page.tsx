'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { createTeam } from '@/lib/services'
import { getActiveGames, Game } from '@/lib/game-services'
import { Button } from '@/components/shared/ui/button'
import { Input } from '@/components/shared/ui/input'
import { Textarea } from '@/components/shared/ui/textarea'
import { ImageUpload } from '@/components/shared/ui/image-upload'
import toast from 'react-hot-toast'
import { Users, Gamepad2, Link as LinkIcon, Shield } from 'lucide-react'
import Image from 'next/image'

export default function CreateTeamPage() {
    const { user } = useAuth()
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [games, setGames] = useState<Game[]>([])
    const [loadingGames, setLoadingGames] = useState(true)
    const [formData, setFormData] = useState({
        name: '',
        tag: '',
        logo: '',
        description: '',
        game: ''
    })

    useEffect(() => {
        fetchGames()
    }, [])

    const fetchGames = async () => {
        try {
            const data = await getActiveGames()
            setGames(data)
            if (data.length > 0) {
                setFormData(prev => ({ ...prev, game: data[0].name }))
            }
            setLoadingGames(false)
        } catch (error) {
            console.error('Error fetching games:', error)
            toast.error('Failed to load games')
            setLoadingGames(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!user) return

        setLoading(true)
        try {
            await createTeam(user.uid, {
                name: formData.name,
                tag: formData.tag,
                logo: formData.logo || `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name)}&background=random`,
                description: formData.description,
                game: formData.game as any,
                invites: []
            })

            toast.success('Team created successfully!')
            router.push('/teams/my-team')
        } catch (error: any) {
            console.error('Error creating team:', error)
            toast.error(error.message || 'Failed to create team')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="container mx-auto max-w-2xl px-4 py-8">
            <div className="space-y-6">
                <div className="text-center space-y-2">
                    <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
                        <Shield className="text-violet-500" />
                        Create Your Team
                    </h1>
                    <p className="text-[#5E5E76]">
                        Form a squad, recruit members, and compete in tournaments.
                    </p>
                </div>

                <div className="clay-card border border-[#181826]/10 rounded-xl p-6 md:p-8 backdrop-blur-sm">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-4">
                            {/* Team Name */}
                            <div>
                                <label className="text-sm font-medium text-[#2D2D42] mb-1.5 block">
                                    Team Name
                                </label>
                                <div className="relative">
                                    <Users className="absolute left-3 top-2.5 h-5 w-5 text-[#8C8CA1]" />
                                    <Input
                                        placeholder="e.g. Sentinels"
                                        className="pl-10 bg-[#F4F3F8] border-[#181826]/10 focus:border-violet-500"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        required
                                        maxLength={30}
                                    />
                                </div>
                            </div>

                            {/* Tag & Game */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-[#2D2D42] mb-1.5 block">
                                        Team Tag (Short)
                                    </label>
                                    <Input
                                        placeholder="e.g. SEN"
                                        className="bg-[#F4F3F8] border-[#181826]/10 focus:border-violet-500 uppercase"
                                        value={formData.tag}
                                        onChange={e => setFormData({ ...formData, tag: e.target.value.toUpperCase() })}
                                        required
                                        maxLength={5}
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-[#2D2D42] mb-1.5 block">
                                        Main Game
                                    </label>
                                    <div className="relative">
                                        <Gamepad2 className="absolute left-3 top-2.5 h-5 w-5 text-[#8C8CA1]" />
                                        <select
                                            className="w-full h-10 pl-10 rounded-lg bg-[#F4F3F8] border border-[#181826]/10 text-[#181826] focus:border-violet-500 focus:ring-violet-500 sm:text-sm"
                                            value={formData.game}
                                            onChange={e => setFormData({ ...formData, game: e.target.value })}
                                            disabled={loadingGames}
                                        >
                                            {loadingGames ? (
                                                <option>Loading games...</option>
                                            ) : games.length === 0 ? (
                                                <option>No games available</option>
                                            ) : (
                                                games.map(game => (
                                                    <option key={game.id} value={game.name}>
                                                        {game.displayName}
                                                    </option>
                                                ))
                                            )}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Logo Upload */}
                            <div>
                                <ImageUpload
                                    label="Team Logo"
                                    value={formData.logo}
                                    onChange={(url) => setFormData({ ...formData, logo: url })}
                                />
                                <p className="text-xs text-[#8C8CA1] mt-1">
                                    Recommended size: 500x500px.
                                </p>
                            </div>

                            {/* Description */}
                            <div>
                                <label className="text-sm font-medium text-[#2D2D42] mb-1.5 block">
                                    Description
                                </label>
                                <Textarea
                                    placeholder="Tell us about your team..."
                                    className="bg-[#F4F3F8] border-[#181826]/10 focus:border-violet-500 min-h-[100px]"
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    maxLength={200}
                                />
                            </div>
                        </div>

                        <Button
                            type="submit"
                            className="w-full bg-violet-600 hover:bg-violet-700"
                            disabled={loading}
                        >
                            {loading ? 'Creating Squad...' : 'Create Team'}
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    )
}
