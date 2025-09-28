'use client';

import { AppShell } from './components/AppShell';
import { VideoPlayer } from './components/VideoPlayer';
import { TemplateCard } from './components/TemplateCard';
import { MonetizationOptions } from './components/MonetizationOptions';
import { InsuranceStatus } from './components/InsuranceStatus';
import { StakingWidget } from './components/StakingWidget';
import { 
  Video, 
  Shield, 
  Coins, 
  Users, 
  TrendingUp, 
  Play,
  Star,
  ArrowRight,
  Zap
} from 'lucide-react';
import Link from 'next/link';

// Mock data
const featuredTemplates = [
  {
    id: '1',
    name: 'Tech Review',
    description: 'Professional template for product reviews and tech content',
    previewUrl: '/videos/tech-review.mp4',
    thumbnailUrl: '/images/template-tech.jpg',
    duration: 30,
    popularity: 1250,
    category: 'Technology',
    isPremium: false
  },
  {
    id: '2',
    name: 'Crypto Explainer',
    description: 'Animated template perfect for explaining DeFi concepts',
    previewUrl: '/videos/crypto-explainer.mp4',
    thumbnailUrl: '/images/template-crypto.jpg',
    duration: 45,
    popularity: 890,
    category: 'Finance',
    isPremium: true
  },
  {
    id: '3',
    name: 'Gaming Highlights',
    description: 'Dynamic template for gaming content and highlights',
    previewUrl: '/videos/gaming.mp4',
    thumbnailUrl: '/images/template-gaming.jpg',
    duration: 60,
    popularity: 2100,
    category: 'Gaming',
    isPremium: false
  }
];

const mockInsurancePolicy = {
  id: 'POL-001',
  type: 'content' as const,
  status: 'active' as const,
  coverage: 10000,
  premium: 50,
  expiryDate: '2024-12-31',
  claimsUsed: 1,
  maxClaims: 5
};

const mockStakingData = {
  totalStaked: 1250000,
  userStaked: 5000,
  apy: 12.5,
  rewards: 125.50,
  poolCapacity: 2000000,
  userTokenBalance: 1500
};

export default function HomePage() {
  return (
    <AppShell variant="glass">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <section className="text-center mb-16">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold text-gradient mb-6">
              Decentralized Video Creation & Distribution Platform
            </h1>
            <p className="text-xl text-text-secondary mb-8 leading-relaxed">
              Create, distribute, and monetize videos with built-in insurance protection. 
              Powered by Base blockchain for transparent, secure, and creator-friendly operations.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/create" className="btn-primary inline-flex items-center">
                <Video className="w-5 h-5 mr-2" />
                Start Creating
              </Link>
              <Link href="/insurance" className="btn-secondary inline-flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                Get Protected
              </Link>
            </div>
          </div>
        </section>

        {/* Platform Stats */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-16">
          <div className="metric-card text-center">
            <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Video className="w-6 h-6 text-accent" />
            </div>
            <div className="text-3xl font-bold text-fg mb-1">12.5K</div>
            <div className="text-text-secondary text-sm">Videos Created</div>
          </div>
          
          <div className="metric-card text-center">
            <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Users className="w-6 h-6 text-accent" />
            </div>
            <div className="text-3xl font-bold text-fg mb-1">3.2K</div>
            <div className="text-text-secondary text-sm">Active Creators</div>
          </div>
          
          <div className="metric-card text-center">
            <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Coins className="w-6 h-6 text-accent" />
            </div>
            <div className="text-3xl font-bold text-fg mb-1">$2.1M</div>
            <div className="text-text-secondary text-sm">Creator Earnings</div>
          </div>
          
          <div className="metric-card text-center">
            <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Shield className="w-6 h-6 text-accent" />
            </div>
            <div className="text-3xl font-bold text-fg mb-1">$850K</div>
            <div className="text-text-secondary text-sm">Insurance Pool</div>
          </div>
        </section>

        {/* Featured Templates */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-fg mb-2">Featured Templates</h2>
              <p className="text-text-secondary">
                Professional templates to jumpstart your video creation
              </p>
            </div>
            <Link href="/create" className="btn-secondary inline-flex items-center">
              View All
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredTemplates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                variant="preview"
              />
            ))}
          </div>
        </section>

        {/* Core Features */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-fg mb-4">Platform Features</h2>
            <p className="text-text-secondary max-w-2xl mx-auto">
              Everything you need to create, distribute, and monetize your video content
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Automated Video Generation */}
            <div className="glass-card p-6 text-center hover:glow-accent transition-all duration-300">
              <div className="w-16 h-16 bg-accent/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-accent" />
              </div>
              <h3 className="font-semibold text-fg mb-2">AI Video Generation</h3>
              <p className="text-text-secondary text-sm">
                Create professional videos instantly using AI-powered templates and media library
              </p>
            </div>

            {/* Creator Monetization */}
            <div className="glass-card p-6 text-center hover:glow-accent transition-all duration-300">
              <div className="w-16 h-16 bg-accent/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Coins className="w-8 h-8 text-accent" />
              </div>
              <h3 className="font-semibold text-fg mb-2">Multi-Stream Revenue</h3>
              <p className="text-text-secondary text-sm">
                Monetize through ads, subscriptions, tips, and NFT rewards
              </p>
            </div>

            {/* Insurance Protection */}
            <div className="glass-card p-6 text-center hover:glow-accent transition-all duration-300">
              <div className="w-16 h-16 bg-accent/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-accent" />
              </div>
              <h3 className="font-semibold text-fg mb-2">Built-in Insurance</h3>
              <p className="text-text-secondary text-sm">
                Protect your content and revenue with decentralized insurance coverage
              </p>
            </div>

            {/* Cross-Promotion Network */}
            <div className="glass-card p-6 text-center hover:glow-accent transition-all duration-300">
              <div className="w-16 h-16 bg-accent/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-accent" />
              </div>
              <h3 className="font-semibold text-fg mb-2">Creator Network</h3>
              <p className="text-text-secondary text-sm">
                Collaborate and cross-promote with other creators to grow your audience
              </p>
            </div>
          </div>
        </section>

        {/* Insurance & Staking Section */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          <div>
            <h3 className="text-2xl font-bold text-fg mb-6">Insurance Protection</h3>
            <InsuranceStatus policy={mockInsurancePolicy} />
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-fg mb-6">Stake & Earn</h3>
            <StakingWidget data={mockStakingData} />
          </div>
        </section>

        {/* Call to Action */}
        <section className="glass-card p-12 text-center glow-accent">
          <h2 className="text-3xl font-bold text-fg mb-4">
            Ready to Transform Your Video Creation?
          </h2>
          <p className="text-text-secondary text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of creators who are already earning more and creating better content 
            with CineChain's decentralized platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/create" className="btn-primary inline-flex items-center">
              <Play className="w-5 h-5 mr-2" />
              Create Your First Video
            </Link>
            <Link href="/docs" className="btn-secondary inline-flex items-center">
              Learn More
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
