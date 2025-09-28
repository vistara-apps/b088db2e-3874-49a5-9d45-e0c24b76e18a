'use client';

import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { VideoPlayer } from '../components/VideoPlayer';
import { MonetizationOptions } from '../components/MonetizationOptions';
import { 
  Play, 
  Edit, 
  Share2, 
  MoreHorizontal, 
  Eye, 
  DollarSign,
  TrendingUp,
  Calendar,
  Filter,
  Plus
} from 'lucide-react';
import Link from 'next/link';

// Mock video data
const userVideos = [
  {
    id: '1',
    title: 'DeFi Explained: Yield Farming Basics',
    description: 'A comprehensive guide to understanding yield farming in decentralized finance',
    thumbnailUrl: '/images/video-defi.jpg',
    videoUrl: '/videos/defi-explained.mp4',
    duration: 180,
    views: 12500,
    earnings: 245.50,
    status: 'published',
    createdAt: '2024-01-15',
    monetization: {
      ads: true,
      subscriptions: false,
      tips: true
    }
  },
  {
    id: '2',
    title: 'Base Network Tutorial',
    description: 'Getting started with Base blockchain development',
    thumbnailUrl: '/images/video-base.jpg',
    videoUrl: '/videos/base-tutorial.mp4',
    duration: 240,
    views: 8900,
    earnings: 178.25,
    status: 'published',
    createdAt: '2024-01-10',
    monetization: {
      ads: true,
      subscriptions: true,
      tips: true
    }
  },
  {
    id: '3',
    title: 'NFT Creation Workshop',
    description: 'Learn how to create and mint your first NFT',
    thumbnailUrl: '/images/video-nft.jpg',
    videoUrl: '/videos/nft-workshop.mp4',
    duration: 300,
    views: 15600,
    earnings: 312.80,
    status: 'published',
    createdAt: '2024-01-05',
    monetization: {
      ads: true,
      subscriptions: false,
      tips: true
    }
  },
  {
    id: '4',
    title: 'Smart Contract Security',
    description: 'Best practices for secure smart contract development',
    thumbnailUrl: '/images/video-security.jpg',
    videoUrl: '/videos/security.mp4',
    duration: 420,
    views: 6700,
    earnings: 134.50,
    status: 'draft',
    createdAt: '2024-01-20',
    monetization: {
      ads: false,
      subscriptions: false,
      tips: false
    }
  }
];

export default function VideosPage() {
  const [selectedVideo, setSelectedVideo] = useState<typeof userVideos[0] | null>(null);
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [showMonetization, setShowMonetization] = useState(false);

  const filteredVideos = userVideos.filter(video => 
    filter === 'all' || video.status === filter
  );

  const totalEarnings = userVideos.reduce((sum, video) => sum + video.earnings, 0);
  const totalViews = userVideos.reduce((sum, video) => sum + video.views, 0);
  const publishedCount = userVideos.filter(video => video.status === 'published').length;

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-fg mb-2">My Videos</h1>
            <p className="text-text-secondary">
              Manage your video content and track performance
            </p>
          </div>
          <Link href="/create" className="btn-primary inline-flex items-center">
            <Plus className="w-5 h-5 mr-2" />
            Create Video
          </Link>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="metric-card">
            <div className="flex items-center space-x-2 mb-2">
              <Play className="w-5 h-5 text-accent" />
              <span className="text-text-secondary text-sm">Total Videos</span>
            </div>
            <div className="text-2xl font-bold text-fg">{userVideos.length}</div>
          </div>

          <div className="metric-card">
            <div className="flex items-center space-x-2 mb-2">
              <Eye className="w-5 h-5 text-accent" />
              <span className="text-text-secondary text-sm">Total Views</span>
            </div>
            <div className="text-2xl font-bold text-fg">{totalViews.toLocaleString()}</div>
          </div>

          <div className="metric-card">
            <div className="flex items-center space-x-2 mb-2">
              <DollarSign className="w-5 h-5 text-accent" />
              <span className="text-text-secondary text-sm">Total Earnings</span>
            </div>
            <div className="text-2xl font-bold text-accent">{formatCurrency(totalEarnings)}</div>
          </div>

          <div className="metric-card">
            <div className="flex items-center space-x-2 mb-2">
              <TrendingUp className="w-5 h-5 text-accent" />
              <span className="text-text-secondary text-sm">Published</span>
            </div>
            <div className="text-2xl font-bold text-fg">{publishedCount}</div>
          </div>
        </div>

        {/* Filters and Actions */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-text-secondary" />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as 'all' | 'published' | 'draft')}
                className="input-field"
              >
                <option value="all">All Videos</option>
                <option value="published">Published</option>
                <option value="draft">Drafts</option>
              </select>
            </div>
          </div>

          <button
            onClick={() => setShowMonetization(!showMonetization)}
            className="btn-secondary"
          >
            <DollarSign className="w-4 h-4 mr-2" />
            Monetization Settings
          </button>
        </div>

        {/* Monetization Panel */}
        {showMonetization && (
          <div className="mb-8">
            <MonetizationOptions />
          </div>
        )}

        {/* Videos Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVideos.map((video) => (
            <div key={video.id} className="glass-card overflow-hidden group">
              {/* Video Thumbnail */}
              <div className="relative aspect-video bg-surface/50">
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                
                {/* Play Button */}
                <button
                  onClick={() => setSelectedVideo(video)}
                  className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                >
                  <div className="w-16 h-16 bg-accent/90 rounded-full flex items-center justify-center">
                    <Play className="w-8 h-8 text-bg ml-1" />
                  </div>
                </button>

                {/* Duration */}
                <div className="absolute bottom-2 right-2 bg-black/80 text-white px-2 py-1 rounded text-xs">
                  {formatDuration(video.duration)}
                </div>

                {/* Status Badge */}
                <div className={`absolute top-2 left-2 px-2 py-1 rounded-full text-xs font-medium ${
                  video.status === 'published' 
                    ? 'bg-success/20 text-success' 
                    : 'bg-warning/20 text-warning'
                }`}>
                  {video.status === 'published' ? 'Live' : 'Draft'}
                </div>
              </div>

              {/* Video Info */}
              <div className="p-4">
                <h3 className="font-semibold text-fg mb-2 line-clamp-2">{video.title}</h3>
                <p className="text-text-secondary text-sm mb-4 line-clamp-2">
                  {video.description}
                </p>

                {/* Stats */}
                <div className="flex items-center justify-between text-sm text-text-secondary mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1">
                      <Eye className="w-3 h-3" />
                      <span>{video.views.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-3 h-3" />
                      <span>{formatDate(video.createdAt)}</span>
                    </div>
                  </div>
                  <div className="text-accent font-semibold">
                    {formatCurrency(video.earnings)}
                  </div>
                </div>

                {/* Monetization Status */}
                <div className="flex items-center space-x-2 mb-4">
                  {video.monetization.ads && (
                    <span className="px-2 py-1 bg-accent/20 text-accent text-xs rounded">Ads</span>
                  )}
                  {video.monetization.subscriptions && (
                    <span className="px-2 py-1 bg-accent/20 text-accent text-xs rounded">Subs</span>
                  )}
                  {video.monetization.tips && (
                    <span className="px-2 py-1 bg-accent/20 text-accent text-xs rounded">Tips</span>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <button className="p-2 hover:bg-surface rounded-lg transition-colors duration-200">
                      <Edit className="w-4 h-4 text-text-secondary" />
                    </button>
                    <button className="p-2 hover:bg-surface rounded-lg transition-colors duration-200">
                      <Share2 className="w-4 h-4 text-text-secondary" />
                    </button>
                    <button className="p-2 hover:bg-surface rounded-lg transition-colors duration-200">
                      <MoreHorizontal className="w-4 h-4 text-text-secondary" />
                    </button>
                  </div>
                  
                  {video.status === 'draft' && (
                    <button className="btn-primary text-sm px-4 py-2">
                      Publish
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* No Videos */}
        {filteredVideos.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center mx-auto mb-4">
              <Play className="w-8 h-8 text-text-secondary" />
            </div>
            <h3 className="text-lg font-semibold text-fg mb-2">No videos found</h3>
            <p className="text-text-secondary mb-6">
              {filter === 'all' 
                ? "You haven't created any videos yet" 
                : `No ${filter} videos found`
              }
            </p>
            <Link href="/create" className="btn-primary inline-flex items-center">
              <Plus className="w-5 h-5 mr-2" />
              Create Your First Video
            </Link>
          </div>
        )}

        {/* Video Player Modal */}
        {selectedVideo && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="max-w-4xl w-full">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-white">{selectedVideo.title}</h3>
                <button
                  onClick={() => setSelectedVideo(null)}
                  className="text-white hover:text-gray-300"
                >
                  ✕
                </button>
              </div>
              <VideoPlayer
                src={selectedVideo.videoUrl}
                title={selectedVideo.title}
                variant="fullscreen"
              />
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
