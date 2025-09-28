'use client';

import { useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize } from 'lucide-react';

interface VideoPlayerProps {
  src: string;
  title: string;
  variant?: 'default' | 'embedded' | 'fullscreen';
  poster?: string;
  autoPlay?: boolean;
}

export function VideoPlayer({ 
  src, 
  title, 
  variant = 'default', 
  poster,
  autoPlay = false 
}: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const containerClasses = {
    default: 'glass-card overflow-hidden',
    embedded: 'rounded-lg overflow-hidden',
    fullscreen: 'fixed inset-0 z-50 bg-black'
  };

  const videoClasses = {
    default: 'w-full aspect-video',
    embedded: 'w-full h-full',
    fullscreen: 'w-full h-full object-contain'
  };

  return (
    <div className={containerClasses[variant]}>
      <div className="relative group">
        <video
          className={videoClasses[variant]}
          poster={poster}
          muted={isMuted}
          autoPlay={autoPlay}
          loop
        >
          <source src={src} type="video/mp4" />
          Your browser does not support the video tag.
        </video>

        {/* Video Controls Overlay */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-3 bg-black/50 rounded-full text-white hover:bg-black/70 transition-colors duration-200"
            >
              {isPlaying ? (
                <Pause className="w-6 h-6" />
              ) : (
                <Play className="w-6 h-6" />
              )}
            </button>

            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-2 bg-black/50 rounded-full text-white hover:bg-black/70 transition-colors duration-200"
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5" />
              ) : (
                <Volume2 className="w-5 h-5" />
              )}
            </button>

            {variant !== 'fullscreen' && (
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="p-2 bg-black/50 rounded-full text-white hover:bg-black/70 transition-colors duration-200"
              >
                <Maximize className="w-5 h-5" />
              </button>
            )}

            {variant === 'fullscreen' && (
              <button
                onClick={() => setIsFullscreen(false)}
                className="p-2 bg-black/50 rounded-full text-white hover:bg-black/70 transition-colors duration-200"
              >
                <Minimize className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Video Title */}
        {variant === 'default' && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
            <h3 className="text-white font-semibold">{title}</h3>
          </div>
        )}
      </div>

      {/* Video Info (for embedded variant) */}
      {variant === 'embedded' && (
        <div className="p-4 bg-surface">
          <h4 className="font-semibold text-fg">{title}</h4>
        </div>
      )}
    </div>
  );
}
