import type { Metadata } from 'next'
import { Inter, Orbitron } from 'next/font/google'
import './globals.css'
import { Navigation } from '@/components/Navigation'
import { Footer } from '@/components/Footer'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
})

const orbitron = Orbitron({ 
  subsets: ['latin'],
  variable: '--font-orbitron',
})

export const metadata: Metadata = {
  title: 'NFT Arena Masters - Epic NFT Gaming Platform',
  description: 'Join the ultimate NFT gaming arena where masters compete, trade, and dominate. Experience cutting-edge gameplay with stunning visuals and seamless user experience.',
  keywords: ['NFT', 'gaming', 'arena', 'masters', 'blockchain', 'crypto', 'trading'],
  authors: [{ name: 'NFT Arena Masters Team' }],
  openGraph: {
    title: 'NFT Arena Masters - Epic NFT Gaming Platform',
    description: 'Join the ultimate NFT gaming arena where masters compete, trade, and dominate.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NFT Arena Masters',
    description: 'Join the ultimate NFT gaming arena where masters compete, trade, and dominate.',
  },
  viewport: 'width=device-width, initial-scale=1',
  themeColor: '#0ea5e9',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${orbitron.variable}`}>
      <body className="font-sans">
        <div className="min-h-screen flex flex-col">
          <Navigation />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  )
}
