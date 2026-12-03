'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/contexts/auth-context'
import { AuthModal } from '@/components/auth/auth'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/shared/ui/avatar'
import { Button } from '@/components/shared/ui/button'
import { User, LogOut, Trophy, Menu, X, Gamepad2 } from 'lucide-react'
import { cn } from '@/lib/utils'

import { ProfileEditModal } from '@/components/profile/ProfileEditModal'
import { MyTournamentsModal } from '@/components/tournaments/MyTournamentsModal'
import { ThemeToggle } from '@/components/shared/ThemeToggle'

export default function Navbar() {
  const pathname = usePathname()

  if (pathname?.startsWith('/diuec') || pathname?.startsWith('/auth')) {
    return null
  }

  const { user, userProfile, signOut } = useAuth()
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [showProfileModal, setShowProfileModal] = useState(false)
  const [showTournamentsModal, setShowTournamentsModal] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)

  useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    const originalStyle = window.getComputedStyle(document.body).overflow
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = originalStyle
    }
    return () => {
      document.body.style.overflow = originalStyle
    }
  }, [isMobileMenuOpen])

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    if (href === '/tournaments') {
      return pathname?.startsWith('/tournaments') || pathname?.startsWith('/games')
    }
    return pathname?.startsWith(href)
  }

  const navItems = [
    { href: '/', label: 'Home' },
    { href: '/tournaments', label: 'Tournaments' },
    { href: '/teams', label: 'Teams' },
    { href: '/leaderboard', label: 'Leaderboard' },
  ]

  const authNavItems = user
    ? [
        { href: '/dashboard', label: 'Dashboard' },
        { href: '/chat', label: 'Chat' },
      ]
    : []

  const handleSignOut = async () => {
    await signOut()
    setIsMobileMenuOpen(false)
  }

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <>
    <header
      className={cn(
        'sticky top-0 z-50 transition-[background-color,box-shadow,border-color] duration-200 h-16 w-full backdrop-blur-md border-b border-[#181826]/8',
        isScrolled
          ? 'bg-[#FFFFFF]/95 dark:bg-[#10121F]/95 shadow-[0_10px_28px_-8px_rgba(32,28,64,0.12)]'
          : 'bg-[#FAF9FD]/95 dark:bg-[#10121F]/90 shadow-[0_6px_20px_-8px_rgba(32,28,64,0.07)]'
      )}
    >
      <div className="container mx-auto px-4 h-full flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-[12px] clay-btn-primary flex items-center justify-center shrink-0">
            <Gamepad2 className="w-4 h-4 text-white" strokeWidth={1.75} />
          </div>
          <span className="font-display text-lg font-semibold tracking-tight text-[#181826]">
            DIU Esports
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1.5" aria-label="Main navigation">
          {[...navItems, ...authNavItems].map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'px-3.5 py-2 rounded-[12px] text-sm font-medium transition-[background-color,color,box-shadow] duration-150',
                  active
                    ? 'bg-[#EFEBFD] text-[#5433E8] shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_2px_6px_-2px_rgba(109,74,255,0.18)]'
                    : 'text-[#52526B] hover:text-[#181826] hover:bg-white/75'
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <ThemeToggle />
          {user ? (
            <div
              className="relative"
              onMouseEnter={() => setIsProfileMenuOpen(true)}
              onMouseLeave={() => setIsProfileMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-[14px] clay-btn-secondary cursor-pointer"
                aria-label="User menu"
                aria-expanded={isProfileMenuOpen}
              >
                <Avatar className="h-7 w-7">
                  <AvatarImage src={userProfile?.photoURL || ''} />
                  <AvatarFallback className="bg-[#EFEBFD] text-[#5433E8] text-xs font-semibold">
                    {userProfile?.displayName?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium text-[#181826] max-w-[120px] truncate">
                  {userProfile?.displayName || 'Player'}
                </span>
              </button>

              {/* Seamless hover bridge (pt-2 instead of mt-2 so cursor never leaves hover area) */}
              <div
                className={cn(
                  'absolute right-0 top-full pt-2 w-56 z-30 transition-[opacity,transform] duration-150 origin-top-right',
                  isProfileMenuOpen
                    ? 'opacity-100 translate-y-0 pointer-events-auto'
                    : 'opacity-0 -translate-y-1 pointer-events-none'
                )}
              >
                <div className="clay-card p-2">
                  <div className="px-3 py-2">
                    <p className="text-sm font-medium text-[#181826] truncate">
                      {userProfile?.displayName}
                    </p>
                    <p className="text-xs text-[#8C8CA1] truncate">{userProfile?.email}</p>
                  </div>
                  <div className="h-px bg-[#181826]/8 my-1.5" />

                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false)
                      setShowProfileModal(true)
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 text-sm text-[#2D2D42] hover:bg-[#EFEBFD] hover:text-[#5433E8] transition-colors rounded-[12px] w-full text-left"
                  >
                    <User className="w-4 h-4" strokeWidth={1.75} />
                    Profile
                  </button>
                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false)
                      setShowTournamentsModal(true)
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 text-sm text-[#2D2D42] hover:bg-[#EFEBFD] hover:text-[#5433E8] transition-colors rounded-[12px] w-full text-left"
                  >
                    <Trophy className="w-4 h-4" strokeWidth={1.75} />
                    My Tournaments
                  </button>

                  <div className="h-px bg-[#181826]/8 my-1.5" />
                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false)
                      signOut()
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 text-sm text-[#DC2626] hover:bg-red-50 transition-colors rounded-[12px] w-full text-left"
                  >
                    <LogOut className="w-4 h-4" strokeWidth={1.75} />
                    Sign out
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <Button onClick={() => setShowAuthModal(true)}>Sign in</Button>
          )}
        </div>

        <div className="md:hidden flex items-center gap-2 ml-auto">
          <ThemeToggle />
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-[12px] clay-btn-secondary text-[#181826]"
            aria-label="Toggle menu"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </header>

      {/* Mobile Navigation — Compact Right-Side Staggered Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 top-16 z-[55] bg-[#181826]/15 backdrop-blur-[2px] md:hidden"
            />
            <nav
              aria-label="Mobile navigation"
              className="fixed top-20 right-4 z-[60] md:hidden flex flex-col items-end gap-2 w-auto max-w-[240px]"
            >
              {(() => {
                const items: Array<{
                  key: string
                  content: React.ReactNode
                }> = []

                if (user) {
                  items.push({
                    key: 'user-name',
                    content: (
                      <div className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#FAF9FD]/95 backdrop-blur-md shadow-[0_8px_20px_-6px_rgba(32,28,64,0.16)] border border-white/90 text-xs font-semibold text-[#181826]">
                        <Avatar className="h-5 w-5">
                          <AvatarImage src={userProfile?.photoURL || ''} />
                          <AvatarFallback className="bg-[#EFEBFD] text-[#5433E8] text-[10px]">
                            {userProfile?.displayName?.charAt(0) || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <span className="truncate max-w-[140px]">
                          {userProfile?.displayName || 'Player'}
                        </span>
                      </div>
                    ),
                  })
                }

                ;[...navItems, ...authNavItems].forEach((item) => {
                  const active = isActive(item.href)
                  items.push({
                    key: item.href,
                    content: (
                      <Link
                        href={item.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={cn(
                          'px-4 py-2 rounded-full text-sm font-medium backdrop-blur-md shadow-[0_8px_20px_-6px_rgba(32,28,64,0.14)] border transition-colors',
                          active
                            ? 'bg-[#6D4AFF] text-white border-[#6D4AFF]'
                            : 'bg-[#FAF9FD]/95 text-[#181826] border-white/90 hover:text-[#6D4AFF]'
                        )}
                      >
                        {item.label}
                      </Link>
                    ),
                  })
                })

                if (user) {
                  items.push(
                    {
                      key: 'profile',
                      content: (
                        <button
                          onClick={() => {
                            setIsMobileMenuOpen(false)
                            setShowProfileModal(true)
                          }}
                          className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-[#FAF9FD]/95 text-[#2D2D42] border border-white/90 backdrop-blur-md shadow-[0_8px_20px_-6px_rgba(32,28,64,0.14)]"
                        >
                          <User className="h-3.5 w-3.5 text-[#6D4AFF]" />
                          <span>Profile</span>
                        </button>
                      ),
                    },
                    {
                      key: 'my-tournaments',
                      content: (
                        <button
                          onClick={() => {
                            setIsMobileMenuOpen(false)
                            setShowTournamentsModal(true)
                          }}
                          className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-[#FAF9FD]/95 text-[#2D2D42] border border-white/90 backdrop-blur-md shadow-[0_8px_20px_-6px_rgba(32,28,64,0.14)]"
                        >
                          <Trophy className="h-3.5 w-3.5 text-[#6D4AFF]" />
                          <span>My Tournaments</span>
                        </button>
                      ),
                    },
                    {
                      key: 'sign-out',
                      content: (
                        <button
                          onClick={handleSignOut}
                          className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-[#FEE2E2]/95 text-[#DC2626] border border-red-200 backdrop-blur-md shadow-[0_8px_20px_-6px_rgba(32,28,64,0.14)]"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>Sign out</span>
                        </button>
                      ),
                    }
                  )
                } else {
                  items.push({
                    key: 'sign-in',
                    content: (
                      <button
                        onClick={() => {
                          setIsMobileMenuOpen(false)
                          setShowAuthModal(true)
                        }}
                        className="px-5 py-2 rounded-full text-sm font-medium clay-btn-primary"
                      >
                        Sign in
                      </button>
                    ),
                  })
                }

                return items.map((entry, idx) => (
                  <motion.div
                    key={entry.key}
                    initial={{ opacity: 0, x: 28 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{
                      duration: 0.2,
                      delay: idx * 0.045,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    {entry.content}
                  </motion.div>
                ))
              })()}
            </nav>
          </>
        )}
      </AnimatePresence>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onLogin={() => setShowAuthModal(false)}
      />
      <ProfileEditModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
      />
      <MyTournamentsModal
        isOpen={showTournamentsModal}
        onClose={() => setShowTournamentsModal(false)}
      />
    </>
  )
}
