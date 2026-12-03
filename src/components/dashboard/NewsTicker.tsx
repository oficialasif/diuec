'use client'

import { Bell, Calendar } from 'lucide-react'

interface NewsItem {
    id: string
    title: string
    type: 'announcement' | 'event'
}

export default function NewsTicker({ items }: { items: NewsItem[] }) {
    if (items.length === 0) return null

    // Repeat items enough times so each half exceeds viewport width for a seamless loop
    const repeatCount = Math.max(2, Math.ceil(6 / items.length))
    const halfTrack = Array.from({ length: repeatCount }).flatMap(() => items)

    return (
        <div className="w-full bg-[#EFEBFD]/85 border-b border-[#6D4AFF]/15 overflow-hidden relative h-10 flex items-center select-none">
            <div className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-[#EFEBFD] to-transparent w-16 z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 bg-gradient-to-l from-[#EFEBFD] to-transparent w-16 z-10 pointer-events-none" />

            <div className="flex w-max animate-scroll">
                {[0, 1].map((groupIndex) => (
                    <div key={groupIndex} className="flex shrink-0 items-center">
                        {halfTrack.map((item, i) => (
                            <div
                                key={`${groupIndex}-${item.id}-${i}`}
                                className="flex items-center gap-2 text-sm text-[#2D2D42] whitespace-nowrap pr-14"
                            >
                                {item.type === 'announcement' ? (
                                    <Bell className="w-4 h-4 text-[#6D4AFF] shrink-0" />
                                ) : (
                                    <Calendar className="w-4 h-4 text-[#16A34A] shrink-0" />
                                )}
                                <span className="font-medium text-[#181826]">{item.title}</span>
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    )
}
