'use client';

import { ReactNode } from 'react';
import { ConnectWallet, Wallet } from '@coinbase/onchainkit/wallet';
import { Name, Avatar } from '@coinbase/onchainkit/identity';
import { Video, Shield, Coins, Users, Menu, X } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface AppShellProps {
  children: ReactNode;
  variant?: 'default' | 'glass';
}

export function AppShell({ children, variant = 'default' }: AppShellProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const navigation = [
    { name: 'Create', href: '/create', icon: Video },
    { name: 'My Videos', href: '/videos', icon: Video },
    { name: 'Insurance', href: '/insurance', icon: Shield },
    { name: 'Monetization', href: '/monetization', icon: Coins },
    { name: 'Network', href: '/network', icon: Users },
  ];

  const shellClasses = variant === 'glass' 
    ? 'min-h-screen bg-bg/95 backdrop-blur-sm' 
    : 'min-h-screen bg-bg';

  return (
    <div className={shellClasses}>
      {/* Header */}
      <header className="glass-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
                <Video className="w-5 h-5 text-bg" />
              </div>
              <span className="text-xl font-bold text-gradient">CineChain</span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-8">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-200 ${
                      isActive 
                        ? 'bg-accent/20 text-accent' 
                        : 'text-text-secondary hover:text-fg hover:bg-surface/50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="font-medium">{item.name}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Wallet Connection */}
            <div className="flex items-center space-x-4">
              <Wallet>
                <ConnectWallet>
                  <div className="flex items-center space-x-2 btn-primary">
                    <Avatar className="w-6 h-6" />
                    <Name />
                  </div>
                </ConnectWallet>
              </Wallet>

              {/* Mobile menu button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 rounded-lg text-text-secondary hover:text-fg hover:bg-surface/50"
              >
                {isMobileMenuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-surface/95 backdrop-blur-sm">
            <div className="px-4 py-2 space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center space-x-3 px-3 py-3 rounded-lg transition-all duration-200 ${
                      isActive 
                        ? 'bg-accent/20 text-accent' 
                        : 'text-text-secondary hover:text-fg hover:bg-surface/50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="glass-card border-t border-border mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <div className="w-6 h-6 bg-accent rounded flex items-center justify-center">
                <Video className="w-4 h-4 text-bg" />
              </div>
              <span className="text-sm text-text-secondary">
                © 2024 CineChain. Decentralized video platform on Base.
              </span>
            </div>
            <div className="flex space-x-6 text-sm text-text-secondary">
              <Link href="/docs" className="hover:text-fg transition-colors duration-200">
                Documentation
              </Link>
              <Link href="/support" className="hover:text-fg transition-colors duration-200">
                Support
              </Link>
              <Link href="/theme-preview" className="hover:text-fg transition-colors duration-200">
                Themes
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
