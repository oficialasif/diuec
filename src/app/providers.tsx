'use client'

import { ThemeProvider } from 'next-themes'
import { usePathname } from 'next/navigation'
import { ReactNode } from 'react'

export function Providers({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const isAdminRoute = pathname?.startsWith('/diuec') ?? false

  return (
    <ThemeProvider
      key={isAdminRoute ? 'admin-theme' : 'user-theme'}
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      storageKey={isAdminRoute ? 'diuec-admin-theme' : 'diuec-user-theme'}
    >
      {children}
    </ThemeProvider>
  )
}
