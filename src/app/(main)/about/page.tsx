'use client'

import { motion } from 'framer-motion'
import { Trophy, Users, Target, History, Medal, Award, Star } from 'lucide-react'
import { useEffect, useState } from 'react'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { Loader2 } from 'lucide-react'

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
}

const achievements = [
  {
    title: 'Tournaments Hosted',
    description: 'Major events across PUBG, Valorant, and more',
    icon: Trophy,
    count: '120+'
  },
  {
    title: 'Community Members',
    description: 'The largest student gaming network in BD',
    icon: Users,
    count: '5,000+'
  },
  {
    title: 'Active Teams',
    description: 'Supported squads across 25+ game titles',
    icon: Target,
    count: '350+'
  },
  {
    title: 'Years of Legacy',
    description: 'Defining university esports since 2020',
    icon: History,
    count: '4+'
  }
]

interface TeamMember {
  id: string
  name: string
  role: string
  image: string
}

export default function AboutPage() {
  const [team, setTeam] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'team'))
        const teamData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as TeamMember[]
        setTeam(teamData)
      } catch (error) {
        console.error('Error fetching team:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchTeam()
  }, [])

  return (
    <div className="min-h-screen bg-[#F4F3F8] text-[#181826] pt-24">
      {/* Mission Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-14"
            {...fadeIn}
          >
            <span className="inline-flex px-3.5 py-1.5 rounded-full bg-[#EFEBFD] text-[#6D4AFF] text-xs font-medium mb-4">
              About DIUEC
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold mb-5 text-[#181826] tracking-tight">
              Our Mission
            </h1>
            <p className="text-[#5E5E76] text-base sm:text-lg max-w-3xl mx-auto leading-relaxed">
              To define the future of collegiate esports in Bangladesh. We provide a structured platform for
              Daffodil International University students to compete, collaborate, and build careers in the
              gaming industry.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            <motion.div
              className="clay-card p-8"
              {...fadeIn}
            >
              <h2 className="font-display text-xl font-semibold mb-3 flex items-center gap-3 text-[#181826]">
                <span className="w-9 h-9 rounded-[12px] bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center">
                  <Target className="w-4 h-4" />
                </span>
                Our Vision
              </h2>
              <p className="text-[#5E5E76] leading-relaxed text-sm sm:text-base">
                To establish DIU as the premier hub for esports talent in South Asia. We envision a campus where
                gaming is celebrated alongside traditional sports, producing athletes who represent Bangladesh
                on the global stage.
              </p>
            </motion.div>

            <motion.div
              className="clay-card p-8"
              {...fadeIn}
            >
              <h2 className="font-display text-xl font-semibold mb-3 flex items-center gap-3 text-[#181826]">
                <span className="w-9 h-9 rounded-[12px] bg-[#FFF3E8] text-[#EA580C] flex items-center justify-center">
                  <Star className="w-4 h-4" />
                </span>
                Core Values
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-[#5E5E76] text-sm font-medium pt-2">
                {['Excellence', 'Integrity', 'Inclusivity', 'Innovation'].map((val) => (
                  <li key={val} className="clay-card-subtle px-4 py-2.5 flex items-center gap-2.5">
                    <div className="w-2 h-2 bg-[#6D4AFF] rounded-full" />
                    {val}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Achievements Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-12"
            {...fadeIn}
          >
            <h2 className="font-display text-3xl font-semibold text-[#181826] mb-2">Community Impact</h2>
            <p className="text-[#5E5E76] text-base">
              Milestones across seasons and tournaments
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {achievements.map((achievement, index) => (
              <motion.div
                key={achievement.title}
                className="clay-card clay-card-interactive p-6 text-center"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
              >
                <div className="w-12 h-12 mx-auto mb-5 bg-[#EFEBFD] rounded-[14px] flex items-center justify-center">
                  <achievement.icon className="w-6 h-6 text-[#6D4AFF]" />
                </div>
                <h3 className="font-display text-3xl font-semibold mb-1 text-[#181826] tabular-nums">{achievement.count}</h3>
                <h4 className="text-sm font-semibold text-[#2D2D42] mb-2">{achievement.title}</h4>
                <p className="text-xs text-[#5E5E76] leading-relaxed">{achievement.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-12"
            {...fadeIn}
          >
            <h2 className="font-display text-3xl font-semibold text-[#181826] mb-2">Leadership</h2>
            <p className="text-[#5E5E76] text-base">
              The students driving DIU Esports forward
            </p>
          </motion.div>

          {loading ? (
            <div className="flex justify-center items-center h-48">
              <Loader2 className="w-7 h-7 animate-spin text-[#6D4AFF]" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {team.map((member, index) => (
                <motion.div
                  key={member.id}
                  className="clay-card overflow-hidden p-2.5"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.08 }}
                >
                  <div className="relative h-64 rounded-[16px] overflow-hidden">
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-[#181826]/85 via-[#181826]/40 to-transparent p-4 pt-12">
                      <h3 className="text-lg font-semibold text-white">{member.name}</h3>
                      <p className="text-[#EFEBFD] text-xs font-medium">{member.role}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* History Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto clay-card p-8 sm:p-10">
          <motion.div
            className="text-center mb-10"
            {...fadeIn}
          >
            <h2 className="font-display text-3xl font-semibold text-[#181826] mb-2">Our Legacy</h2>
            <p className="text-[#5E5E76] text-base">
              From a student gaming club to a national collegiate contender
            </p>
          </motion.div>

          <div className="space-y-6">
            {[
              { year: '2020', title: 'The Beginning', desc: 'Founded by a group of passionate students during the global lockdown, DIUEC started as a way to connect students through Discord and mobile gaming.' },
              { year: '2021', title: 'First Steps', desc: 'Hosted our first inter-department PUBG Mobile tournament with over 50 teams participating, establishing our presence on campus.' },
              { year: '2022', title: 'Rapid Growth', desc: 'Expanded to PC titles like Valorant and CS:GO. Partnered with national brands for sponsorship and launched the official "DIU Cup".' },
              { year: '2023', title: 'National Stage', desc: 'Our representative teams placed Top 3 in multiple national inter-university championships. Community membership crossed 3,000 students.' },
              { year: '2024', title: 'The Ultimate Hub', desc: 'Launched this platform to automate tournaments and team management, solidifying DIU EC as the most technologically advanced student gaming body in Bangladesh.' }
            ].map((item) => (
              <div key={item.year} className="flex gap-5 items-start">
                <div className="px-3.5 py-2 rounded-[12px] bg-[#EFEBFD] text-[#6D4AFF] font-mono text-sm font-semibold shrink-0 tabular-nums">
                  {item.year}
                </div>
                <div className="clay-card-subtle p-4 flex-1">
                  <h3 className="text-base font-semibold text-[#181826] mb-1">{item.title}</h3>
                  <p className="text-sm text-[#5E5E76] leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
} 