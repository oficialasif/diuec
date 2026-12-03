'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
    LayoutDashboard,
    Users,
    Trophy,
    FileText,
    Bell,
    ChevronLeft,
    ChevronRight,
    Menu,
    X,
    Gamepad2,
    Headphones,
    DollarSign
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
    { href: '/diuec/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/diuec/dashboard/users', label: 'Users', icon: Users },
    { href: '/diuec/dashboard/tournaments', label: 'Tournaments', icon: Trophy },
    { href: '/diuec/dashboard/teams', label: 'Teams', icon: Users },
    { href: '/diuec/dashboard/payments', label: 'Payments', icon: DollarSign },
    { href: '/diuec/dashboard/games', label: 'Games', icon: Gamepad2 },
    { href: '/diuec/dashboard/support', label: 'Support', icon: Headphones },
    { href: '/diuec/dashboard/content', label: 'Content', icon: FileText },
    { href: '/diuec/dashboard/announcements', label: 'Announcements', icon: Bell },
]

export default function AdminSidebar() {
    const pathname = usePathname()
    const [isCollapsed, setIsCollapsed] = useState(false)
    const [isMobileOpen, setIsMobileOpen] = useState(false)

    const isActive = (href: string) => {
        if (href === '/diuec/dashboard') {
            return pathname === href
        }
        return pathname?.startsWith(href)
    }

    return (
        <>
            {/* Mobile Menu Button */}
            <button
                onClick={() => setIsMobileOpen(!isMobileOpen)}
                className="lg:hidden fixed top-3.5 left-4 z-50 p-2 clay-btn-secondary text-[#181826]"
                aria-label="Toggle admin sidebar"
            >
                {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Mobile Overlay */}
            {isMobileOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-[#181826]/25 backdrop-blur-xs z-40"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={cn(
                    "fixed lg:relative inset-y-0 left-0 z-40 flex flex-col bg-[#FAF9FD] border-r border-[#181826]/10 transition-[width,transform] duration-200",
                    isCollapsed ? "w-20" : "w-68",
                    isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
                )}
            >
                {/* Logo */}
                <div className="h-16 flex items-center justify-between px-4 border-b border-[#181826]/10">
                    {!isCollapsed && (
                        <Link href="/diuec/dashboard" className="flex items-center gap-2.5">
                            <div className="w-9 h-9 clay-btn-primary flex items-center justify-center shrink-0">
                                <LayoutDashboard className="w-4 h-4 text-white" strokeWidth={1.75} />
                            </div>
                            <div>
                                <h1 className="text-base font-semibold text-[#181826] leading-tight">
                                    DIUEC Admin
                                </h1>
                                <p className="text-[11px] text-[#8C8CA1]">Platform management</p>
                            </div>
                        </Link>
                    )}
                    <button
                        onClick={() => setIsCollapsed(!isCollapsed)}
                        className="hidden lg:flex p-1.5 hover:bg-[#ECEAF4] rounded-[10px] transition-colors text-[#5E5E76]"
                        aria-label="Collapse sidebar"
                    >
                        {isCollapsed ? (
                            <ChevronRight className="w-4 h-4" />
                        ) : (
                            <ChevronLeft className="w-4 h-4" />
                        )}
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto py-4 px-3" aria-label="Admin navigation">
                    <div className="space-y-1">
                        {navItems.map((item) => {
                            const Icon = item.icon
                            const active = isActive(item.href)

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setIsMobileOpen(false)}
                                    className={cn(
                                        "flex items-center gap-3 px-3.5 py-2.5 rounded-[14px] transition-[background-color,color,box-shadow] duration-150",
                                        active
                                            ? "bg-[#EFEBFD] text-[#6D4AFF] shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_4px_12px_-4px_rgba(109,74,255,0.2)]"
                                            : "text-[#5E5E76] hover:bg-[#ECEAF4]/70 hover:text-[#181826]"
                                    )}
                                >
                                    <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                                    {!isCollapsed && (
                                        <span className="font-medium text-sm">{item.label}</span>
                                    )}
                                </Link>
                            )
                        })}
                    </div>
                </nav>

                {/* Footer */}
                <div className="p-4 border-t border-[#181826]/10">
                    {!isCollapsed && (
                        <div className="clay-card-subtle p-3.5">
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
                                <p className="text-xs font-medium text-[#181826]">System operational</p>
                            </div>
                            <p className="text-[11px] text-[#8C8CA1] mt-1">Firebase &amp; storage active</p>
                        </div>
                    )}
                </div>
            </aside>
        </>
    )
}
