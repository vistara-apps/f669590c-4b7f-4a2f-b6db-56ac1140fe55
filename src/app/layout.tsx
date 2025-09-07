import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'NFT Arena Masters',
  description: 'Battle, Upgrade, Conquer: Your NFTs Ultimate Arena',
  keywords: ['NFT', 'Battle', 'Game', 'Base', 'Blockchain'],
  authors: [{ name: 'NFT Arena Masters Team' }],
  openGraph: {
    title: 'NFT Arena Masters',
    description: 'Battle, Upgrade, Conquer: Your NFTs Ultimate Arena',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'NFT Arena Masters',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NFT Arena Masters',
    description: 'Battle, Upgrade, Conquer: Your NFTs Ultimate Arena',
    images: ['/og-image.png'],
  },
  viewport: 'width=device-width, initial-scale=1',
  themeColor: '#1a1a2e',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-bg text-text antialiased`}>
        <div className="min-h-screen">
          {children}
        </div>
      </body>
    </html>
  );
}
