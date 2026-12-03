'use client'

import Link from 'next/link'
import { Facebook, Mail, MessageCircle, Github } from 'lucide-react'
import { usePathname } from 'next/navigation'
import Image from 'next/image'

export default function Footer() {
  const pathname = usePathname()

  if (pathname === '/chat' || pathname === '/community' || pathname?.startsWith('/diuec') || pathname?.startsWith('/auth')) {
    return null
  }

  return (
    <footer className="bg-[#FAF9FD] text-[#181826] border-t border-[#181826]/8 mt-16">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          <div className="space-y-4">
            <h3 className="font-display text-xl font-semibold tracking-tight text-[#181826]">
              DIU Esports Community
            </h3>
            <p className="text-[#5E5E76] text-sm leading-relaxed">
              The official gaming and tournament platform at Daffodil International University.
            </p>
            <div className="flex gap-3 pt-1">
              <div className="relative w-14 h-14 clay-card-subtle p-1.5">
                <Image
                  src="/images/footer_diu_ec_logo.png"
                  alt="DIU EC Logo"
                  fill
                  className="object-contain p-1"
                  sizes="56px"
                />
              </div>
              <div className="relative w-14 h-14 clay-card-subtle p-1.5">
                <Image
                  src="/images/footer_diu_logo.png"
                  alt="DIU Logo"
                  fill
                  className="object-contain p-1"
                  sizes="56px"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-[#181826]">Platform</h4>
            <ul className="space-y-2">
              {[
                { href: '/', label: 'Home' },
                { href: '/tournaments', label: 'Tournaments' },
                { href: '/teams', label: 'Teams' },
                { href: '/leaderboard', label: 'Leaderboard' },
                { href: '/about', label: 'About' },
                { href: '/dashboard', label: 'Dashboard' },
                { href: '/chat', label: 'Chat' },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[#5E5E76] hover:text-[#6D4AFF] transition-colors text-sm"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-[#181826]">Games</h4>
            <ul className="space-y-2">
              {[
                { href: '/games/pubg', label: 'PUBG Mobile' },
                { href: '/games/free-fire', label: 'Free Fire' },
                { href: '/games/efootball', label: 'eFootball' },
                { href: '/games/clash-royale', label: 'Clash Royale' },
                { href: '/games/mlbb', label: 'MLBB' },
                { href: '/games/8-ball-pool', label: '8 Ball Pool' },
                { href: '/games/coc', label: 'Clash of Clans' },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[#5E5E76] hover:text-[#6D4AFF] transition-colors text-sm"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-[#181826]">Connect</h4>
            <div className="space-y-2.5">
              <a
                href="https://www.facebook.com/diuec"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-[#5E5E76] hover:text-[#181826] transition-colors text-sm"
              >
                <Facebook className="w-4 h-4 text-[#6D4AFF] shrink-0" strokeWidth={1.75} />
                <span>DIU Esports Community</span>
              </a>
              <a
                href="https://discord.gg/diuec"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-[#5E5E76] hover:text-[#181826] transition-colors text-sm"
              >
                <MessageCircle className="w-4 h-4 text-[#6D4AFF] shrink-0" strokeWidth={1.75} />
                <span>Discord Server</span>
              </a>
              <a
                href="mailto:diuesportscommunity@gmail.com"
                className="flex items-center gap-2.5 text-[#5E5E76] hover:text-[#181826] transition-colors text-sm"
              >
                <Mail className="w-4 h-4 text-[#6D4AFF] shrink-0" strokeWidth={1.75} />
                <span>diuesportscommunity@gmail.com</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#181826]/8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-[#8C8CA1] text-xs">
            © {new Date().getFullYear()} DIU Esports Community. All rights reserved.
          </p>
          <a
            href="https://github.com/oficialasif"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs text-[#5E5E76] hover:text-[#181826] transition-colors"
          >
            <span>Developed by</span>
            <Github className="w-3.5 h-3.5" />
            <span className="font-medium">oficialasif</span>
          </a>
        </div>
      </div>
    </footer>
  )
}
