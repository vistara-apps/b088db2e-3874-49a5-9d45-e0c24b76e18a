'use client';

import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { TemplateCard } from '../components/TemplateCard';
import { VideoPlayer } from '../components/VideoPlayer';
import { 
  Search, 
  Filter, 
  Wand2, 
  Upload, 
  Settings2,
  ArrowRight,
  Sparkles
} from 'lucide-react';

// Mock templates data
const templates = [
  {
    id: '1',
    name: 'Tech Review',
    description: 'Professional template for product reviews and tech content with smooth transitions',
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
    description: 'Animated template perfect for explaining DeFi concepts and blockchain technology',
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
    description: 'Dynamic template for gaming content and highlights with epic transitions',
    previewUrl: '/videos/gaming.mp4',
    thumbnailUrl: '/images/template-gaming.jpg',
    duration: 60,
    popularity: 2100,
    category: 'Gaming',
    isPremium: false
  },
  {
    id: '4',
    name: 'Educational Content',
    description: 'Clean, professional template for tutorials and educational videos',
    previewUrl: '/videos/education.mp4',
    thumbnailUrl: '/images/template-education.jpg',
    duration: 90,
    popularity: 1580,
    category: 'Education',
    isPremium: false
  },
  {
    id: '5',
    name: 'Social Media Promo',
    description: 'Eye-catching template for social media promotions and announcements',
    previewUrl: '/videos/social.mp4',
    thumbnailUrl: '/images/template-social.jpg',
    duration: 15,
    popularity: 3200,
    category: 'Marketing',
    isPremium: true
  },
  {
    id: '6',
    name: 'Music Visualizer',
    description: 'Audio-reactive template perfect for music content and podcasts',
    previewUrl: '/videos/music.mp4',
    thumbnailUrl: '/images/template-music.jpg',
    duration: 120,
    popularity: 950,
    category: 'Music',
    isPremium: true
  }
];

const categories = ['All', 'Technology', 'Finance', 'Gaming', 'Education', 'Marketing', 'Music'];

export default function CreatePage() {
  const [selectedTemplate, setSelectedTemplate] = useState<typeof templates[0] | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showPremiumOnly, setShowPremiumOnly] = useState(false);
  const [step, setStep] = useState<'select' | 'customize' | 'generate'>('select');

  // Video generation form state
  const [videoConfig, setVideoConfig] = useState({
    title: '',
    description: '',
    duration: 30,
    style: 'professional',
    voiceover: false,
    music: true,
    customAssets: [] as File[]
  });

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || template.category === selectedCategory;
    const matchesPremium = !showPremiumOnly || template.isPremium;
    
    return matchesSearch && matchesCategory && matchesPremium;
  });

  const handleTemplateSelect = (template: typeof templates[0]) => {
    setSelectedTemplate(template);
    setStep('customize');
  };

  const handleGenerateVideo = async () => {
    setStep('generate');
    // Simulate video generation
    setTimeout(() => {
      alert('Video generated successfully! Check your videos page.');
    }, 3000);
  };

  if (step === 'generate') {
    return (
      <AppShell>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="w-24 h-24 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse-glow">
              <Sparkles className="w-12 h-12 text-accent" />
            </div>
            <h1 className="text-3xl font-bold text-fg mb-4">Generating Your Video</h1>
            <p className="text-text-secondary mb-8">
              Our AI is creating your video using the "{selectedTemplate?.name}" template...
            </p>
            
            <div className="glass-card p-8 max-w-md mx-auto">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Processing template</span>
                  <span className="text-success">✓</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Generating content</span>
                  <div className="w-4 h-4 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Adding assets</span>
                  <span className="text-text-secondary">Pending</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Final rendering</span>
                  <span className="text-text-secondary">Pending</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  if (step === 'customize' && selectedTemplate) {
    return (
      <AppShell>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <button
              onClick={() => setStep('select')}
              className="text-accent hover:text-accent/80 mb-4"
            >
              ← Back to Templates
            </button>
            <h1 className="text-3xl font-bold text-fg mb-2">Customize Your Video</h1>
            <p className="text-text-secondary">
              Configure your video settings for the "{selectedTemplate.name}" template
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Preview */}
            <div>
              <h3 className="text-xl font-semibold text-fg mb-4">Preview</h3>
              <VideoPlayer
                src={selectedTemplate.previewUrl}
                title={selectedTemplate.name}
                variant="embedded"
              />
            </div>

            {/* Configuration Form */}
            <div className="glass-card p-6">
              <h3 className="text-xl font-semibold text-fg mb-6">Video Configuration</h3>
              
              <form className="space-y-6">
                <div>
                  <label className="block text-text-secondary text-sm mb-2">Video Title</label>
                  <input
                    type="text"
                    value={videoConfig.title}
                    onChange={(e) => setVideoConfig(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Enter your video title"
                    className="input-field w-full"
                  />
                </div>

                <div>
                  <label className="block text-text-secondary text-sm mb-2">Description</label>
                  <textarea
                    value={videoConfig.description}
                    onChange={(e) => setVideoConfig(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe your video content"
                    rows={3}
                    className="input-field w-full resize-none"
                  />
                </div>

                <div>
                  <label className="block text-text-secondary text-sm mb-2">
                    Duration: {videoConfig.duration} seconds
                  </label>
                  <input
                    type="range"
                    min="15"
                    max="180"
                    value={videoConfig.duration}
                    onChange={(e) => setVideoConfig(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                    className="w-full accent-accent"
                  />
                </div>

                <div>
                  <label className="block text-text-secondary text-sm mb-2">Style</label>
                  <select
                    value={videoConfig.style}
                    onChange={(e) => setVideoConfig(prev => ({ ...prev, style: e.target.value }))}
                    className="input-field w-full"
                  >
                    <option value="professional">Professional</option>
                    <option value="casual">Casual</option>
                    <option value="energetic">Energetic</option>
                    <option value="minimal">Minimal</option>
                  </select>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-text-secondary">AI Voiceover</span>
                      <p className="text-xs text-text-secondary">Add AI-generated narration</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setVideoConfig(prev => ({ ...prev, voiceover: !prev.voiceover }))}
                      className={`w-12 h-6 rounded-full transition-colors duration-200 ${
                        videoConfig.voiceover ? 'bg-accent' : 'bg-surface'
                      }`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full transition-transform duration-200 ${
                        videoConfig.voiceover ? 'translate-x-6' : 'translate-x-0.5'
                      }`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-text-secondary">Background Music</span>
                      <p className="text-xs text-text-secondary">Add royalty-free music</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setVideoConfig(prev => ({ ...prev, music: !prev.music }))}
                      className={`w-12 h-6 rounded-full transition-colors duration-200 ${
                        videoConfig.music ? 'bg-accent' : 'bg-surface'
                      }`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full transition-transform duration-200 ${
                        videoConfig.music ? 'translate-x-6' : 'translate-x-0.5'
                      }`} />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-text-secondary text-sm mb-2">Custom Assets</label>
                  <div className="border-2 border-dashed border-border rounded-lg p-4 text-center">
                    <Upload className="w-8 h-8 text-text-secondary mx-auto mb-2" />
                    <p className="text-text-secondary text-sm">
                      Upload your own images, videos, or logos
                    </p>
                    <input
                      type="file"
                      multiple
                      accept="image/*,video/*"
                      className="hidden"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleGenerateVideo}
                  className="w-full btn-primary"
                  disabled={!videoConfig.title}
                >
                  <Wand2 className="w-5 h-5 mr-2" />
                  Generate Video
                </button>
              </form>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-fg mb-2">Create Your Video</h1>
          <p className="text-text-secondary">
            Choose from our professional templates and let AI generate your content
          </p>
        </div>

        {/* Search and Filters */}
        <div className="glass-card p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-text-secondary" />
              <input
                type="text"
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field w-full pl-10"
              />
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="input-field"
            >
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>

            {/* Premium Filter */}
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="premium-only"
                checked={showPremiumOnly}
                onChange={(e) => setShowPremiumOnly(e.target.checked)}
                className="accent-accent"
              />
              <label htmlFor="premium-only" className="text-text-secondary text-sm">
                Premium only
              </label>
            </div>
          </div>
        </div>

        {/* Templates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              variant="selectable"
              onSelect={handleTemplateSelect}
              isSelected={selectedTemplate?.id === template.id}
            />
          ))}
        </div>

        {/* No Results */}
        {filteredTemplates.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-text-secondary" />
            </div>
            <h3 className="text-lg font-semibold text-fg mb-2">No templates found</h3>
            <p className="text-text-secondary">
              Try adjusting your search criteria or browse all templates
            </p>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-12 glass-card p-6">
          <h3 className="text-xl font-semibold text-fg mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="btn-secondary justify-center">
              <Upload className="w-5 h-5 mr-2" />
              Upload Custom Template
            </button>
            <button className="btn-secondary justify-center">
              <Settings2 className="w-5 h-5 mr-2" />
              Template Builder
            </button>
            <button className="btn-secondary justify-center">
              <Wand2 className="w-5 h-5 mr-2" />
              AI Auto-Generate
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
