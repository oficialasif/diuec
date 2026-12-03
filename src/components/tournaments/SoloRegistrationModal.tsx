'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/shared/ui/button'
import { Input } from '@/components/shared/ui/input'
import { X, User } from 'lucide-react'
import { Tournament } from '@/lib/models'

interface SoloRegistrationModalProps {
    isOpen: boolean
    onClose: () => void
    onConfirm: (ingameName: string) => void
    tournament: Tournament | null
}

export function SoloRegistrationModal({
    isOpen,
    onClose,
    onConfirm,
    tournament
}: SoloRegistrationModalProps) {
    const [ingameName, setIngameName] = useState('')

    if (!isOpen || !tournament) return null

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (ingameName.trim()) {
            onConfirm(ingameName.trim())
        }
    }

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-white/95 backdrop-blur-sm">
            <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="clay-card border border-[#181826]/10 rounded-xl w-full max-w-sm overflow-hidden relative"
            >
                <div className="p-6">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h2 className="text-xl font-bold text-[#181826]">Solo Registration</h2>
                            <p className="text-sm text-[#5E5E76] mt-1">Found {tournament.game}</p>
                        </div>
                        <button onClick={onClose} className="text-[#8C8CA1] hover:text-[#181826]">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="space-y-4 mb-6">
                            <div>
                                <label className="block text-sm font-medium text-[#2D2D42] mb-2">
                                    Enter Game Username <span className="text-red-500">*</span>
                                </label>
                                <div className="relativePath">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C8CA1]" />
                                    <Input
                                        placeholder="e.g. PlayerOne"
                                        value={ingameName}
                                        onChange={(e) => setIngameName(e.target.value)}
                                        className="pl-9 bg-[#F4F3F8] border-[#181826]/10 focus:border-violet-500 text-[#181826]"
                                        autoFocus
                                    />
                                </div>
                                <p className="text-xs text-[#8C8CA1] mt-2">
                                    This name will be displayed in the tournament brackets.
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <Button variant="outline" type="button" onClick={onClose} className="flex-1 border-[#181826]/10 text-[#2D2D42]">
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                className="flex-1 bg-violet-600 hover:bg-violet-700 text-white"
                                disabled={!ingameName.trim()}
                            >
                                Confirm Registration
                            </Button>
                        </div>
                    </form>
                </div>
            </motion.div>
        </div>
    )
}
