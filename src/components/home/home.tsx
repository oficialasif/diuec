'use client'

import { useState, useEffect } from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import { CommitteeMember, GalleryImage, Sponsor } from '@/lib/models'
import { AuthModal } from "@/components/auth/auth"
import NewsTicker from '@/components/dashboard/NewsTicker'
import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { Trophy, Users, Gamepad2, Shield } from 'lucide-react'

type Serialized<T> = Omit<T, 'createdAt'> & { createdAt: string | number | Date }

interface AnnouncementItem {
  id: string
  title: string
  content?: string
  type?: 'announcement' | 'event'
}

interface HomeProps {
  committee: Serialized<CommitteeMember>[]
  gallery: Serialized<GalleryImage>[]
  sponsors: Serialized<Sponsor>[]
  announcements?: AnnouncementItem[]
}

const HERO_WORDS = ['CHAMPIONS', 'LEGENDS', 'WARRIORS', 'CONTENDERS', 'VICTORS']

function HeroTypewriter() {
  const [wordIndex, setWordIndex] = useState(0)
  const [text, setText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const currentWord = HERO_WORDS[wordIndex]
    const timer = setTimeout(
      () => {
        if (!isDeleting) {
          const next = currentWord.slice(0, text.length + 1)
          setText(next)
          if (next === currentWord) {
            setTimeout(() => setIsDeleting(true), 1600)
          }
        } else {
          const next = currentWord.slice(0, Math.max(0, text.length - 1))
          setText(next)
          if (next === '') {
            setIsDeleting(false)
            setWordIndex((prev) => (prev + 1) % HERO_WORDS.length)
          }
        }
      },
      isDeleting ? 45 : 90
    )

    return () => clearTimeout(timer)
  }, [text, wordIndex, isDeleting])

  return (
    <span className="inline-flex items-center justify-center text-[#6D4AFF] h-[1.15em] leading-[1.15] whitespace-nowrap align-top">
      <span>{text || '\u200B'}</span>
      <motion.span
        aria-hidden="true"
        animate={{ opacity: [1, 0] }}
        transition={{ duration: 0.65, repeat: Infinity, repeatType: 'reverse' }}
        className="inline-block w-[3px] sm:w-[4px] h-[0.82em] bg-[#6D4AFF] ml-2 rounded-full shrink-0"
      />
    </span>
  )
}

export default function Home({ committee, gallery, sponsors, announcements = [] }: HomeProps) {
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [liveAnnouncements, setLiveAnnouncements] = useState<AnnouncementItem[]>(announcements)
  const [counts, setCounts] = useState({
    members: 0,
    tournaments: 0,
    teams: 0,
    games: 0,
  })

  const [committeeHovered, setCommitteeHovered] = useState(false)
  const [sponsorsHovered, setSponsorsHovered] = useState(false)

  // Listen for live admin announcements
  useEffect(() => {
    const q = query(
      collection(db, 'announcements'),
      orderBy('createdAt', 'desc'),
      limit(5)
    )
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        setLiveAnnouncements(
          snap.docs.map((doc) => {
            const data = doc.data()
            return {
              id: doc.id,
              title: data.title || '',
              content: data.content || '',
              type: data.type === 'event' ? 'event' : 'announcement',
            }
          })
        )
      },
      () => {
        // Fallback to server-rendered announcements on listener error
      }
    )
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setCounts((prev) => {
        const newCounts = { ...prev }
        if (newCounts.members < 5000) newCounts.members += 100
        if (newCounts.tournaments < 120) newCounts.tournaments += 2
        if (newCounts.teams < 350) newCounts.teams += 6
        if (newCounts.games < 25) newCounts.games += 1

        if (
          newCounts.members >= 5000 &&
          newCounts.tournaments >= 120 &&
          newCounts.teams >= 350 &&
          newCounts.games >= 25
        ) {
          clearInterval(interval)
        }

        return newCounts
      })
    }, 25)

    return () => clearInterval(interval)
  }, [])

  const handleLogin = () => {
    setShowAuthModal(false)
  }

  const statItems = [
    {
      label: 'Community members',
      value: counts.members.toLocaleString(),
      delta: '+12.5%',
      icon: Users,
      tint: 'bg-[#EFEBFD] text-[#6D4AFF]',
      stroke: '#6D4AFF',
      path: 'M2 22 C 18 20, 28 10, 44 14 C 58 18, 68 6, 86 8 C 96 9, 106 4, 118 2',
    },
    {
      label: 'Tournaments hosted',
      value: String(counts.tournaments),
      delta: '+8.2%',
      icon: Trophy,
      tint: 'bg-[#E9F9EF] text-[#16A34A]',
      stroke: '#16A34A',
      path: 'M2 20 C 20 22, 32 14, 48 16 C 62 18, 76 10, 92 11 C 102 12, 110 6, 118 4',
    },
    {
      label: 'Active teams',
      value: String(counts.teams),
      delta: '+5.4%',
      icon: Shield,
      tint: 'bg-[#FFF3E8] text-[#EA580C]',
      stroke: '#EA580C',
      path: 'M2 18 C 16 14, 30 22, 46 15 C 60 9, 76 16, 92 10 C 104 6, 112 8, 118 5',
    },
    {
      label: 'Games supported',
      value: String(counts.games),
      delta: '+3.1%',
      icon: Gamepad2,
      tint: 'bg-[#EBF5FF] text-[#0284C7]',
      stroke: '#0284C7',
      path: 'M2 21 C 22 18, 36 15, 52 12 C 68 9, 82 14, 98 7 C 108 4, 114 5, 118 3',
    },
  ]

  const tickerItems = liveAnnouncements
    .filter((a) => a.title || a.content)
    .map((a) => ({
      id: a.id,
      title: a.content ? `${a.title}: ${a.content.substring(0, 80)}` : a.title,
      type: (a.type === 'event' ? 'event' : 'announcement') as 'announcement' | 'event',
    }))

  return (
    <div className="min-h-screen bg-[#F4F3F8] text-[#181826]">
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onLogin={handleLogin}
      />

      {/* Live Admin Announcements Ticker (shows only when admin posts announcements) */}
      {tickerItems.length > 0 && <NewsTicker items={tickerItems} />}

      {/* Hero Section (70% Typography + 30% Full-Width Bottom-Flush Claymorphism Counter) */}
      <section className={`${tickerItems.length > 0 ? 'min-h-[calc(100vh-6.5rem)]' : 'min-h-[calc(100vh-4rem)]'} pt-6 pb-0 flex flex-col justify-between`}>
        {/* Top ~70%: Esports Typography + Typewriter */}
        <div className="flex-1 flex items-center justify-center py-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="space-y-5"
            >
              <p className="font-mono text-xs sm:text-sm font-medium text-[#5433E8] tracking-[0.14em] uppercase">
                DIU ESPORTS // SEASON 2026 // ARENA READY
              </p>

              <h1 className="font-display text-5xl sm:text-7xl lg:text-[84px] font-bold tracking-tight text-[#181826] leading-[1.08] uppercase">
                GAMING FOR
                <br />
                <HeroTypewriter />
              </h1>

              <p className="font-mono text-xs text-[#8C8CA1] tracking-wider pt-2">
                VERIFIED ROSTERS &bull; LIVE BRACKETS &bull; CAMPUS LEADERBOARDS
              </p>
            </motion.div>
          </div>
        </div>

        {/* Bottom ~30%: Single Full-Width Claymorphism Counter Container (Top-Rounded Only) */}
        <div className="w-full">
          <div className="clay-card !rounded-t-[28px] !rounded-b-none border-b-0 border-x-0 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[#181826]/8">
              {statItems.map((stat) => {
                const Icon = stat.icon
                return (
                  <div key={stat.label} className="py-3 sm:py-2 lg:px-6 first:lg:pl-0 last:lg:pr-0 flex flex-col justify-between gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-[#5E5E76]">{stat.label}</span>
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center ${stat.tint}`}>
                        <Icon className="w-4 h-4" strokeWidth={1.75} />
                      </div>
                    </div>
                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <p className="font-display text-3xl font-semibold text-[#181826] tabular-nums tracking-tight">
                          {stat.value}
                        </p>
                        <span className="text-xs font-medium text-[#16A34A] tabular-nums">
                          {stat.delta} <span className="text-[#8C8CA1] font-normal">vs last season</span>
                        </span>
                      </div>
                      <svg viewBox="0 0 120 26" className="w-20 sm:w-24 h-7 shrink-0" aria-hidden="true">
                        <path
                          d={stat.path}
                          fill="none"
                          stroke={stat.stroke}
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Gallery Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-10 text-center">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#181826] tracking-tight">Moments</h2>
            <p className="text-[#5E5E76] text-sm sm:text-base mt-1">Captured highlights from campus tournaments</p>
          </div>

          {gallery.length > 0 ? (
            <div className="columns-1 md:columns-3 lg:columns-4 gap-5 space-y-5">
              {gallery.map((img) => (
                <div
                  key={img.id}
                  className="clay-card p-2.5 group break-inside-avoid mb-5"
                >
                  <div className="relative w-full rounded-[14px] overflow-hidden">
                    <Image
                      src={img.imageUrl}
                      alt={img.title || 'Gallery Image'}
                      width={img.width || 600}
                      height={img.height || 400}
                      className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    {img.title && (
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#181826]/75 via-[#181826]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-3.5">
                        <p className="text-white text-sm font-medium">{img.title}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="clay-card p-12 text-center text-[#8C8CA1] text-sm">No images in gallery yet.</div>
          )}
        </div>
      </section>

      {/* Committee Members Section (Directly Above Sponsors) */}
      <section className="py-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 text-center">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#181826] tracking-tight">
            Committee Members 2026
          </h2>
          <p className="text-[#5E5E76] text-sm sm:text-base mt-1">
            The organizers leading DIU Esports Community
          </p>
        </div>

        {committee.length > 0 ? (
          <div
            className="relative w-full overflow-hidden py-4"
            onMouseEnter={() => setCommitteeHovered(true)}
            onMouseLeave={() => setCommitteeHovered(false)}
          >
            <div className="absolute top-0 bottom-0 left-0 w-24 bg-gradient-to-r from-[#F4F3F8] to-transparent z-10 pointer-events-none" />
            <div className="absolute top-0 bottom-0 right-0 w-24 bg-gradient-to-l from-[#F4F3F8] to-transparent z-10 pointer-events-none" />

            <motion.div
              className="flex w-max items-center"
              animate={committeeHovered ? {} : { x: "-50%" }}
              transition={{
                repeat: Infinity,
                ease: "linear",
                duration: Math.max(30, committee.length * 5),
              }}
            >
              {[...Array(2)].map((_, groupIndex) => (
                <div key={groupIndex} className="flex shrink-0">
                  {Array.from({ length: Math.ceil(15 / committee.length) }).flatMap(() => committee).map((member, idx) => (
                    <div
                      key={`${groupIndex}-${member.id}-${idx}`}
                      className="w-60 flex-shrink-0 mx-3"
                    >
                      <div className="clay-card clay-card-interactive p-6 flex flex-col items-center text-center">
                        <div className="relative w-24 h-24 rounded-full overflow-hidden mb-4 border-2 border-white shadow-[0_6px_16px_-4px_rgba(32,28,64,0.14)]">
                          <Image src={member.image} alt={member.name} fill className="object-cover" />
                        </div>
                        <h3 className="font-semibold text-base text-[#181826] mb-1 truncate w-full">{member.name}</h3>
                        <p className="text-[#6D4AFF] text-xs truncate w-full font-medium">{member.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </motion.div>
          </div>
        ) : (
          <div className="text-center text-[#8C8CA1] py-12 text-sm">Loading committee members...</div>
        )}
      </section>

      {/* Sponsors Section */}
      <section className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#181826] tracking-tight mb-8 text-center">
            Our Sponsors
          </h2>

          {sponsors.length > 0 ? (
            <div
              className="sponsor-scroll-container overflow-hidden relative"
              onMouseEnter={() => setSponsorsHovered(true)}
              onMouseLeave={() => setSponsorsHovered(false)}
            >
              <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-[#F4F3F8] to-transparent z-10 pointer-events-none" />
              <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-[#F4F3F8] to-transparent z-10 pointer-events-none" />

              <div className="flex w-full overflow-hidden">
                <motion.div
                  className="flex w-max items-center"
                  animate={sponsorsHovered ? {} : { x: "-50%" }}
                  transition={{
                    repeat: Infinity,
                    ease: "linear",
                    duration: Math.max(20, sponsors.length * 5),
                  }}
                >
                  {[...Array(2)].map((_, groupIndex) => (
                    <div key={groupIndex} className="flex shrink-0">
                      {Array.from({ length: Math.ceil(15 / sponsors.length) }).flatMap(() => sponsors).map((sponsor, idx) => (
                        <div key={`${groupIndex}-${sponsor.id}-${idx}`} className="sponsor-logo mx-3 flex items-center justify-center">
                          <div className="relative w-full h-full">
                            <Image src={sponsor.logo} alt={sponsor.name} fill className="object-contain" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </motion.div>
              </div>
            </div>
          ) : (
            <div className="text-center text-[#8C8CA1] text-sm">Become a sponsor today</div>
          )}
        </div>
      </section>
    </div>
  )
}
