'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { collection, doc, setDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { uploadImage } from '@/lib/upload'
import { getActiveGames, Game } from '@/lib/game-services'
import { Button } from '@/components/shared/ui/button'
import { Input } from '@/components/shared/ui/input'
import { ArrowLeft, Upload, X } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import Image from 'next/image'

export default function CreateTournamentPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [games, setGames] = useState<Game[]>([])
    const [loadingGames, setLoadingGames] = useState(true)
    const [bannerFile, setBannerFile] = useState<File | null>(null)
    const [bannerPreview, setBannerPreview] = useState<string>('')
    const [uploading, setUploading] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        game: '',
        format: 'SQUAD' as 'SOLO' | 'DUO' | 'TRIO' | 'SQUAD',
        type: 'ELIMINATION' as 'ELIMINATION' | 'BATTLE_ROYALE' | 'GROUP_KNOCKOUT',
        maxTeams: 8,
        prizePool: '',
        entryFee: '',
        startDate: '',
        endDate: '',
        description: '',
        rules: '',
        facebookLink: '',
        discordLink: '',
        chatGroupLink: '',
        rulebookLink: '',
    })

    useEffect(() => {
        fetchGames()
    }, [])

    const fetchGames = async () => {
        try {
            const data = await getActiveGames()
            setGames(data)
            setLoadingGames(false)
        } catch (error) {
            console.error('Error fetching games:', error)
            toast.error('Failed to load games')
            setLoadingGames(false)
        }
    }

    const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                toast.error('Image must be less than 5MB')
                return
            }
            setBannerFile(file)
            setBannerPreview(URL.createObjectURL(file))
        }
    }

    const handleRemoveBanner = () => {
        setBannerFile(null)
        setBannerPreview('')
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            let bannerUrl = ''

            if (bannerFile) {
                setUploading(true)
                bannerUrl = await uploadImage(bannerFile, 'tournaments')
                setUploading(false)
            }

            const tournamentRef = doc(collection(db, 'tournaments'))

            await setDoc(tournamentRef, {
                id: tournamentRef.id,
                title: formData.name,
                game: formData.game,
                format: formData.format,
                type: formData.type,
                description: formData.description,
                rules: formData.rules ? formData.rules.split('\n').filter(r => r.trim()) : [],
                prizePool: formData.prizePool,
                entryFee: formData.entryFee,
                image: bannerUrl,
                facebookLink: formData.facebookLink,
                discordLink: formData.discordLink,
                chatGroupLink: formData.chatGroupLink,
                rulebookLink: formData.rulebookLink,
                maxTeams: Number(formData.maxTeams),
                teamSize: formData.format === 'SOLO' ? 1 : formData.format === 'DUO' ? 2 : formData.format === 'TRIO' ? 3 : 4,
                registeredTeams: 0,
                status: 'upcoming',
                startDate: new Date(formData.startDate),
                endDate: new Date(formData.endDate),
                createdAt: new Date(),
                updatedAt: new Date()
            })

            toast.success('Tournament created successfully!')
            router.push('/diuec/dashboard/tournaments')
        } catch (error: any) {
            console.error('Error creating tournament:', error)
            toast.error(error.message || 'Failed to create tournament')
            setLoading(false)
            setUploading(false)
        }
    }

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <Link href="/diuec/dashboard/tournaments">
                        <Button variant="outline" size="sm" className="gap-1.5">
                            <ArrowLeft className="w-4 h-4" />
                            Back
                        </Button>
                    </Link>
                    <div>
                        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181826]">Create Tournament</h1>
                        <p className="text-sm text-[#5E5E76]">Configure tournament rules, schedule, and registration details</p>
                    </div>
                </div>
            </div>

            {/* Clean Desktop Form Layout */}
            <form onSubmit={handleSubmit} className="clay-card p-6 sm:p-8 divide-y divide-[#181826]/8">
                {/* Section 1: Basic Information */}
                <div className="pb-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-4">
                        <h2 className="font-display text-base font-semibold text-[#181826]">Basic Information</h2>
                        <p className="text-xs text-[#5E5E76] mt-1">Title, game title, bracket format, and team capacity.</p>
                    </div>
                    <div className="lg:col-span-8 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-[#2D2D42] mb-1.5">Tournament Name *</label>
                                <Input
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="e.g. DIU Championship 2026"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-[#2D2D42] mb-1.5">Game *</label>
                                <select
                                    required
                                    value={formData.game}
                                    onChange={(e) => {
                                        const selectedGame = e.target.value
                                        setFormData({
                                            ...formData,
                                            game: selectedGame,
                                            type: selectedGame === 'EFOOTBALL' ? 'GROUP_KNOCKOUT' : formData.type,
                                            format: selectedGame === 'EFOOTBALL' ? 'SOLO' : formData.format
                                        })
                                    }}
                                    disabled={loadingGames}
                                    className="clay-input h-10 w-full px-3.5 text-sm"
                                >
                                    {loadingGames ? (
                                        <option value="">Loading games...</option>
                                    ) : games.length === 0 ? (
                                        <option value="">No games available</option>
                                    ) : (
                                        <>
                                            <option value="">Select a game</option>
                                            {games.map(game => (
                                                <option key={game.id} value={game.name}>
                                                    {game.displayName}
                                                </option>
                                            ))}
                                        </>
                                    )}
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-[#2D2D42] mb-1.5">Tournament Type *</label>
                                <select
                                    required
                                    value={formData.type}
                                    onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                                    className="clay-input h-10 w-full px-3.5 text-sm"
                                >
                                    <option value="ELIMINATION">Elimination</option>
                                    <option value="BATTLE_ROYALE">Battle Royale</option>
                                    <option value="GROUP_KNOCKOUT">Group Stage + Knockout</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-[#2D2D42] mb-1.5">Format *</label>
                                <select
                                    required
                                    value={formData.format}
                                    onChange={(e) => setFormData({ ...formData, format: e.target.value as any })}
                                    className="clay-input h-10 w-full px-3.5 text-sm"
                                >
                                    <option value="SOLO">Solo</option>
                                    <option value="DUO">Duo</option>
                                    <option value="TRIO">Trio</option>
                                    <option value="SQUAD">Squad</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-[#2D2D42] mb-1.5">Max Teams *</label>
                                <Input
                                    type="number"
                                    required
                                    min="2"
                                    max="128"
                                    value={formData.maxTeams}
                                    onChange={(e) => setFormData({ ...formData, maxTeams: Number(e.target.value) })}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section 2: Banner */}
                <div className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-4">
                        <h2 className="font-display text-base font-semibold text-[#181826]">Tournament Banner</h2>
                        <p className="text-xs text-[#5E5E76] mt-1">1920x1080 recommended. PNG, JPG, or WEBP up to 5MB.</p>
                    </div>
                    <div className="lg:col-span-8">
                        {bannerPreview ? (
                            <div className="relative w-full h-56 rounded-[16px] overflow-hidden bg-[#ECEAF4]">
                                <Image
                                    src={bannerPreview}
                                    alt="Banner preview"
                                    fill
                                    className="object-cover"
                                />
                                <button
                                    type="button"
                                    onClick={handleRemoveBanner}
                                    className="absolute top-3 right-3 p-2 bg-[#DC2626] text-white rounded-full shadow-md hover:brightness-110 transition-all"
                                    aria-label="Remove banner"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        ) : (
                            <label className="clay-inset flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-[#181826]/15 rounded-[16px] cursor-pointer hover:border-[#6D4AFF] transition-colors">
                                <Upload className="w-8 h-8 text-[#6D4AFF] mb-2" />
                                <p className="text-sm text-[#2D2D42] font-medium">Click to upload tournament banner</p>
                                <p className="text-xs text-[#8C8CA1] mt-1">PNG, JPG, WEBP (Max 5MB)</p>
                                <input
                                    type="file"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleBannerChange}
                                />
                            </label>
                        )}
                    </div>
                </div>

                {/* Section 3: Schedule, Prize & Entry */}
                <div className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-4">
                        <h2 className="font-display text-base font-semibold text-[#181826]">Schedule &amp; Prizes</h2>
                        <p className="text-xs text-[#5E5E76] mt-1">Start/end dates, prize pool, and entry fee.</p>
                    </div>
                    <div className="lg:col-span-8 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-[#2D2D42] mb-1.5">Start Date &amp; Time *</label>
                                <Input
                                    type="datetime-local"
                                    required
                                    value={formData.startDate}
                                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-[#2D2D42] mb-1.5">End Date &amp; Time *</label>
                                <Input
                                    type="datetime-local"
                                    required
                                    value={formData.endDate}
                                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-[#2D2D42] mb-1.5">Prize Pool</label>
                                <Input
                                    value={formData.prizePool}
                                    onChange={(e) => setFormData({ ...formData, prizePool: e.target.value })}
                                    placeholder="e.g. ৳10,000"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-[#2D2D42] mb-1.5">Entry Fee</label>
                                <Input
                                    value={formData.entryFee}
                                    onChange={(e) => setFormData({ ...formData, entryFee: e.target.value })}
                                    placeholder="e.g. Free or ৳100"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section 4: Social & Links */}
                <div className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-4">
                        <h2 className="font-display text-base font-semibold text-[#181826]">Community Links</h2>
                        <p className="text-xs text-[#5E5E76] mt-1">Optional rulebook, Discord, Facebook, and chat links.</p>
                    </div>
                    <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-[#2D2D42] mb-1.5">Rulebook Link</label>
                            <Input
                                value={formData.rulebookLink}
                                onChange={(e) => setFormData({ ...formData, rulebookLink: e.target.value })}
                                placeholder="https://..."
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-[#2D2D42] mb-1.5">Discord Server</label>
                            <Input
                                value={formData.discordLink}
                                onChange={(e) => setFormData({ ...formData, discordLink: e.target.value })}
                                placeholder="https://discord.gg/..."
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-[#2D2D42] mb-1.5">Facebook Event</label>
                            <Input
                                value={formData.facebookLink}
                                onChange={(e) => setFormData({ ...formData, facebookLink: e.target.value })}
                                placeholder="https://facebook.com/..."
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-[#2D2D42] mb-1.5">Chat Group Link</label>
                            <Input
                                value={formData.chatGroupLink}
                                onChange={(e) => setFormData({ ...formData, chatGroupLink: e.target.value })}
                                placeholder="https://m.me/..."
                            />
                        </div>
                    </div>
                </div>

                {/* Section 5: Description & Rules */}
                <div className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-4">
                        <h2 className="font-display text-base font-semibold text-[#181826]">Description &amp; Rules</h2>
                        <p className="text-xs text-[#5E5E76] mt-1">Overview and line-by-line tournament rules.</p>
                    </div>
                    <div className="lg:col-span-8 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-[#2D2D42] mb-1.5">Description</label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Tournament overview and format details..."
                                rows={3}
                                className="clay-input w-full p-3.5 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-[#2D2D42] mb-1.5">Rules (one per line)</label>
                            <textarea
                                value={formData.rules}
                                onChange={(e) => setFormData({ ...formData, rules: e.target.value })}
                                placeholder="Enter tournament rules..."
                                rows={5}
                                className="clay-input w-full p-3.5 text-sm"
                            />
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="pt-6 flex items-center justify-end gap-3">
                    <Link href="/diuec/dashboard/tournaments">
                        <Button type="button" variant="outline">
                            Cancel
                        </Button>
                    </Link>
                    <Button type="submit" disabled={loading || uploading}>
                        {uploading ? 'Uploading banner...' : loading ? 'Creating...' : 'Create Tournament'}
                    </Button>
                </div>
            </form>
        </div>
    )
}
