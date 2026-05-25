import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'COSMOS — Cosmic Intelligence OS',
  description:
    'An AI-powered cosmic intelligence operating system combining astrology, realtime astronomy data, and procedural 3D environments.',
  openGraph: {
    title: 'COSMOS',
    description: 'Cosmic Intelligence Operating System',
    type: 'website',
  },
}

export const viewport: Viewport = {
  themeColor: '#00010a',
  colorScheme: 'dark',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <body className="h-full bg-[#00010a] text-slate-200 antialiased overflow-hidden">
        {children}
      </body>
    </html>
  )
}
