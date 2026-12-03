import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Oxanium, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/contexts/auth-context";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Toaster as SonnerToaster } from 'sonner';
import UserCustomCursor from "@/components/shared/UserCustomCursor";
import "@/styles/custom-cursor.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

const oxanium = Oxanium({
  subsets: ["latin"],
  variable: "--font-display",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  minimumScale: 1,
  userScalable: true,
  themeColor: "#F4F3F8",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL('https://diuec.vercel.app'),
  title: "DIU Esports Community",
  icons: {
    icon: '/game-console.png',
    shortcut: '/game-console.png',
    apple: '/game-console.png',
  },
  description: "The official Esports Community platform for Daffodil International University. Join tournaments, creating teams, and compete with the best.",
  keywords: [
    "Esports", "DIU", "Daffodil International University", "Daffodil", "DIU Esports", "DIU Esports Community",
    "Gaming", "Tournament", "Valorant", "PUBG Mobile", "FIFA", "CS2", "Bangladesh Esports",
    "oficialasif", "Asif Mahmud", "Developer Asif", "Full Stack Developer"
  ],
  authors: [{ name: "Asif Mahmud (oficialasif)", url: "https://oficialasif.vercel.app" }, { name: "DIUEC Team" }],
  creator: "oficialasif",
  publisher: "DIU Esports Community",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://diuec.vercel.app",
    title: "DIU Esports Community",
    description: "Join the ultimate university esports experience. Compete, win, and rise to the top.",
    siteName: "DIU Esports Community",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "DIU Esports Community Banner",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DIU Esports Community",
    description: "The official home of DIU Esports. Developed by oficialasif.",
    creator: "@oficialasif",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "name": "DIU Esports Community",
      "url": "https://diuec.vercel.app",
      "potentialAction": {
        "@type": "SearchAction",
        "target": "https://diuec.vercel.app/search?q={search_term_string}",
        "query-input": "required name=search_term_string"
      }
    },
    {
      "@type": "Organization",
      "name": "DIU Esports Community",
      "url": "https://diuec.vercel.app",
      "logo": "https://diuec.vercel.app/logo.png",
      "sameAs": [
        "https://www.facebook.com/diuesports",
        "https://twitter.com/diuesports"
      ]
    },
    {
      "@type": "Person",
      "name": "Asif Mahmud",
      "alternateName": "oficialasif",
      "url": "https://oficialasif.vercel.app",
      "jobTitle": "Lead Developer",
      "worksFor": {
        "@type": "Organization",
        "name": "DIU Esports Community"
      },
      "sameAs": [
        "https://github.com/oficialasif",
        "https://www.facebook.com/OficialAsif2",
        "https://linkedin.com/in/oficialasif",
        "https://oficialasif.vercel.app"
      ]
    }
  ]
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning className={`${jakarta.variable} ${oxanium.variable} ${jetbrainsMono.variable} font-sans min-h-screen bg-[#F4F3F8] text-[#181826] flex flex-col user-cursor-area`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Providers>
          <AuthProvider>
            <UserCustomCursor />
            <Navbar />
            <main className="flex-grow">
              {children}
            </main>
            <Footer />
            <Toaster
              position="top-center"
              toastOptions={{
                style: {
                  background: '#FFFFFF',
                  color: '#181826',
                  borderRadius: '16px',
                  boxShadow: '0 12px 32px -8px rgba(32, 28, 64, 0.14)',
                  border: '1px solid rgba(24, 24, 38, 0.08)',
                },
              }}
            />
            <SonnerToaster richColors position="top-center" />
          </AuthProvider>
        </Providers>
      </body>
    </html>
  );
}
