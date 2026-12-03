'use client'

import AdminSidebar from '@/components/admin/AdminSidebar'
import AdminHeader from '@/components/admin/AdminHeader'
import CustomCursor from '@/components/admin/CustomCursor'
import '@/styles/custom-cursor.css'

export default function AdminDashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="flex h-screen bg-[#F4F3F8] text-[#181826] overflow-hidden admin-cursor-area">
            {/* Custom Cursor */}
            <CustomCursor />

            {/* Sidebar */}
            <AdminSidebar />

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden min-h-0">
                {/* Header */}
                <AdminHeader />

                {/* Content Area (Fixed to viewport on desktop, footer pinned at bottom) */}
                <main className="flex-1 min-h-0 flex flex-col justify-between px-4 sm:px-6 pt-4 pb-3 bg-[#F4F3F8] overflow-hidden">
                    <div className="flex-1 min-h-0 overflow-y-auto">
                        {children}
                    </div>

                    {/* Admin Footer */}
                    <footer className="shrink-0 mt-3 pt-2.5 border-t border-[#181826]/8 flex flex-col sm:flex-row justify-between items-center gap-2 text-[11px] text-[#5E5E76]">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
                            <span>System Status: All systems operational</span>
                        </div>
                        <div>
                            Developed by{' '}
                            <a
                                href="https://github.com/oficialasif"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-semibold text-[#181826] hover:text-[#6D4AFF] transition-colors"
                            >
                                oficialasif
                            </a>{' '}
                            &bull; All rights reserved 2026
                        </div>
                    </footer>
                </main>
            </div>
        </div>
    )
}
