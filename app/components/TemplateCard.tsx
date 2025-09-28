'use client';

import { useState } from 'react';
import { Play, Star, Clock, Users } from 'lucide-react';
import Image from 'next/image';

interface Template {
  id: string;
  name: string;
  description: string;
  previewUrl: string;
  thumbnailUrl: string;
  duration: number;
  popularity: number;
  category: string;
  isPremium: boolean;
}

interface TemplateCardProps {
  template: Template;
  variant?: 'preview' | 'selectable';
  onSelect?: (template: Template) => void;
  isSelected?: boolean;
}

export function TemplateCard({ 
  template, 
  variant = 'preview', 
  onSelect,
  isSelected = false 
}: TemplateCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const handleClick = () => {
    if (variant === 'selectable' && onSelect) {
      onSelect(template);
    }
  };

  const cardClasses = `
    glass-card overflow-hidden transition-all duration-200 cursor-pointer
    ${variant === 'selectable' ? 'hover:scale-105 hover:shadow-xl' : ''}
    ${isSelected ? 'ring-2 ring-accent glow-accent' : ''}
  `;

  return (
    <div 
      className={cardClasses}
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Template Preview */}
      <div className="relative aspect-video bg-surface/50">
        <Image
          src={template.thumbnailUrl}
          alt={template.name}
          fill
          className="object-cover"
        />
        
        {/* Premium Badge */}
        {template.isPremium && (
          <div className="absolute top-2 right-2 bg-accent text-bg px-2 py-1 rounded-full text-xs font-semibold">
            Premium
          </div>
        )}

        {/* Play Button Overlay */}
        <div className={`
          absolute inset-0 bg-black/20 flex items-center justify-center
          transition-opacity duration-200
          ${isHovered ? 'opacity-100' : 'opacity-0'}
        `}>
          <button className="p-4 bg-accent/90 rounded-full text-bg hover:bg-accent transition-colors duration-200">
            <Play className="w-8 h-8" />
          </button>
        </div>

        {/* Category Tag */}
        <div className="absolute bottom-2 left-2 bg-surface/80 backdrop-blur-sm px-2 py-1 rounded text-xs text-text-secondary">
          {template.category}
        </div>
      </div>

      {/* Template Info */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-fg text-lg">{template.name}</h3>
          {variant === 'selectable' && isSelected && (
            <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center">
              <div className="w-3 h-3 bg-bg rounded-full"></div>
            </div>
          )}
        </div>

        <p className="text-text-secondary text-sm mb-4 line-clamp-2">
          {template.description}
        </p>

        {/* Template Stats */}
        <div className="flex items-center justify-between text-xs text-text-secondary">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <Clock className="w-3 h-3" />
              <span>{template.duration}s</span>
            </div>
            <div className="flex items-center space-x-1">
              <Users className="w-3 h-3" />
              <span>{template.popularity}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-1">
            <Star className="w-3 h-3 fill-accent text-accent" />
            <span>4.8</span>
          </div>
        </div>

        {/* Action Button */}
        {variant === 'preview' && (
          <button className="w-full mt-4 btn-primary">
            Use Template
          </button>
        )}
      </div>
    </div>
  );
}
