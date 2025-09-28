import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { ThemeProvider } from './components/ThemeProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'CineChain - Decentralized Video Creation & Distribution',
  description: 'Create, distribute, and monetize videos with built-in insurance on Base',
  keywords: ['video', 'blockchain', 'Base', 'decentralized', 'insurance', 'creator'],
  authors: [{ name: 'CineChain Team' }],
  openGraph: {
    title: 'CineChain - Decentralized Video Platform',
    description: 'Create, distribute, and monetize videos with built-in insurance',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider>
          <Providers>
            {children}
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}
