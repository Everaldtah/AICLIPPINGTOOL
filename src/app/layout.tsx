import type { Metadata } from 'next'
import './globals.css'
import { Toaster } from 'react-hot-toast'

export const metadata: Metadata = {
  title: 'ClipAI — AI Video Clipper & Social Media Automation',
  description:
    'Automatically find viral moments in any video, generate short clips optimized for TikTok, YouTube Shorts, Instagram Reels & Twitter — then post them with one click.',
  keywords: ['ai video clipper', 'viral clips', 'tiktok automation', 'youtube shorts', 'social media'],
  openGraph: {
    title: 'ClipAI — AI Video Clipper',
    description: 'Turn any video into viral short clips. AI-powered. Post everywhere.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-clip-bg text-clip-text antialiased">
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#13132a',
              color: '#e2e8f0',
              border: '1px solid #1e1e40',
              borderRadius: '12px',
            },
          }}
        />
      </body>
    </html>
  )
}
