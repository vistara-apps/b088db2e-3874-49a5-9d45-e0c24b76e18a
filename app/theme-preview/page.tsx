'use client';

import { AppShell } from '../components/AppShell';
import { useTheme } from '../components/ThemeProvider';
import { Palette, Check } from 'lucide-react';

const themes = [
  {
    id: 'default',
    name: 'CineChain Professional',
    description: 'Dark navy with gold accents - Wall Street meets crypto',
    colors: {
      bg: '#0a0e1a',
      surface: '#1e293b',
      accent: '#ffd700',
      text: '#f1f5f9'
    }
  },
  {
    id: 'celo',
    name: 'Celo',
    description: 'Black background with yellow accents',
    colors: {
      bg: '#000000',
      surface: '#1a1a1a',
      accent: '#fbcc5c',
      text: '#ffffff'
    }
  },
  {
    id: 'solana',
    name: 'Solana',
    description: 'Dark purple with magenta accents',
    colors: {
      bg: '#1a0d2e',
      surface: '#2d1b4e',
      accent: '#9945ff',
      text: '#ffffff'
    }
  },
  {
    id: 'base',
    name: 'Base',
    description: 'Dark blue with Base blue accents',
    colors: {
      bg: '#0f172a',
      surface: '#1e293b',
      accent: '#0052ff',
      text: '#f1f5f9'
    }
  },
  {
    id: 'coinbase',
    name: 'Coinbase',
    description: 'Dark navy with Coinbase blue accents',
    colors: {
      bg: '#0c1426',
      surface: '#1a2332',
      accent: '#0052ff',
      text: '#f1f5f9'
    }
  }
];

export default function ThemePreviewPage() {
  const { theme, setTheme } = useTheme();

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-fg mb-2">Theme Preview</h1>
          <p className="text-text-secondary">
            Choose your preferred theme for CineChain
          </p>
        </div>

        {/* Current Theme Info */}
        <div className="glass-card p-6 mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <Palette className="w-6 h-6 text-accent" />
            <h2 className="text-xl font-semibold text-fg">Current Theme</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-fg mb-2">
                {themes.find(t => t.id === theme)?.name || 'Default'}
              </h3>
              <p className="text-text-secondary text-sm">
                {themes.find(t => t.id === theme)?.description || 'Professional finance theme'}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              {Object.entries(themes.find(t => t.id === theme)?.colors || themes[0].colors).map(([key, color]) => (
                <div key={key} className="text-center">
                  <div 
                    className="w-8 h-8 rounded-full border-2 border-border mb-1"
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-xs text-text-secondary capitalize">{key}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Theme Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {themes.map((themeOption) => (
            <div
              key={themeOption.id}
              className={`glass-card p-6 cursor-pointer transition-all duration-200 hover:scale-105 ${
                theme === themeOption.id ? 'ring-2 ring-accent glow-accent' : ''
              }`}
              onClick={() => setTheme(themeOption.id as any)}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-fg">{themeOption.name}</h3>
                {theme === themeOption.id && (
                  <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center">
                    <Check className="w-4 h-4 text-bg" />
                  </div>
                )}
              </div>
              
              <p className="text-text-secondary text-sm mb-4">
                {themeOption.description}
              </p>

              {/* Color Palette */}
              <div className="flex items-center space-x-2">
                {Object.entries(themeOption.colors).map(([key, color]) => (
                  <div
                    key={key}
                    className="w-6 h-6 rounded-full border border-border"
                    style={{ backgroundColor: color }}
                    title={key}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Theme Preview Components */}
        <div className="space-y-8">
          <h2 className="text-2xl font-bold text-fg">Component Preview</h2>
          
          {/* Buttons */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-fg mb-4">Buttons</h3>
            <div className="flex flex-wrap gap-4">
              <button className="btn-primary">Primary Button</button>
              <button className="btn-secondary">Secondary Button</button>
              <button className="btn-primary" disabled>Disabled Button</button>
            </div>
          </div>

          {/* Form Elements */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-fg mb-4">Form Elements</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Text input"
                className="input-field"
              />
              <select className="input-field">
                <option>Select option</option>
                <option>Option 1</option>
                <option>Option 2</option>
              </select>
              <textarea
                placeholder="Textarea"
                rows={3}
                className="input-field resize-none md:col-span-2"
              />
            </div>
          </div>

          {/* Cards */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-fg mb-4">Cards & Metrics</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="metric-card">
                <div className="text-2xl font-bold text-accent mb-1">$12,500</div>
                <div className="text-text-secondary text-sm">Total Earnings</div>
              </div>
              <div className="metric-card">
                <div className="text-2xl font-bold text-fg mb-1">1,250</div>
                <div className="text-text-secondary text-sm">Videos Created</div>
              </div>
              <div className="metric-card">
                <div className="text-2xl font-bold text-success mb-1">98.5%</div>
                <div className="text-text-secondary text-sm">Uptime</div>
              </div>
            </div>
          </div>

          {/* Typography */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-fg mb-4">Typography</h3>
            <div className="space-y-4">
              <h1 className="text-4xl font-bold text-gradient">Display Heading</h1>
              <h2 className="text-2xl font-semibold text-fg">Section Heading</h2>
              <h3 className="text-xl font-medium text-fg">Subsection Heading</h3>
              <p className="text-text-secondary">
                This is body text. Lorem ipsum dolor sit amet, consectetur adipiscing elit. 
                Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
              </p>
              <p className="text-text-secondary text-sm">
                This is small text for captions and secondary information.
              </p>
            </div>
          </div>
        </div>

        {/* Theme Instructions */}
        <div className="glass-card p-6 mt-8">
          <h3 className="text-lg font-semibold text-fg mb-4">Theme Switching</h3>
          <div className="text-text-secondary text-sm space-y-2">
            <p>• Themes are automatically saved to your browser's local storage</p>
            <p>• You can also switch themes using URL parameters: <code className="bg-surface px-2 py-1 rounded">?theme=celo</code></p>
            <p>• Available theme values: default, celo, solana, base, coinbase</p>
            <p>• The theme will persist across page refreshes and browser sessions</p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
