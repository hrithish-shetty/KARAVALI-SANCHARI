import { useState, useEffect } from 'react';
import { openGoogleMaps } from '../lib/utils';
import type { CrowdLevel } from '../lib/supabase';

interface DestinationCardProps {
  name: string;
  description: string;
  location: string;
  image: string;
  onlineImage?: string;
  openingHours?: string | null;
  entryFee?: string | null;
  crowdLevel?: CrowdLevel | null;
  showCrowd?: boolean;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  onOpenEngagement?: (tab: 'reviews' | 'crowd') => void;
}

const CROWD_PILL: Record<CrowdLevel, string> = {
  Low: 'bg-emerald-500/90 text-white',
  Moderate: 'bg-amber-500/90 text-white',
  High: 'bg-orange-600/90 text-white',
  'Very High': 'bg-red-600/90 text-white',
};

export function DestinationCard({
  name,
  description,
  location,
  image,
  onlineImage,
  openingHours,
  entryFee,
  crowdLevel,
  showCrowd = true,
  isFavorite = false,
  onToggleFavorite,
  onOpenEngagement,
}: DestinationCardProps) {
  const [currentSrc, setCurrentSrc] = useState(image || onlineImage || '/images/explore-fallback.jpg');
  const [failedOnce, setFailedOnce] = useState(false);

  useEffect(() => {
    setCurrentSrc(image || onlineImage || '/images/explore-fallback.jpg');
    setFailedOnce(false);
  }, [image, onlineImage]);

  const handleError = () => {
    if (!failedOnce && onlineImage && onlineImage !== currentSrc) {
      setFailedOnce(true);
      setCurrentSrc(onlineImage);
    } else {
      setCurrentSrc('/images/explore-fallback.jpg');
    }
  };

  return (
    <article
      className="group overflow-hidden rounded-2xl
        border border-orange-200/80 bg-white shadow-sm
        transition-all duration-300 hover:-translate-y-1
        hover:border-orange-400 hover:shadow-xl hover:shadow-orange-500/10 flex flex-col"
    >
      <div
        onClick={() => openGoogleMaps(`${name}, ${location}`)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openGoogleMaps(`${name}, ${location}`);
          }
        }}
        className="relative h-56 cursor-pointer overflow-hidden bg-orange-100"
      >
        <img
          src={currentSrc}
          alt={`${name} in ${location}`}
          loading="lazy"
          onError={handleError}
          className="h-full w-full object-cover transition-transform
            duration-500 group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-t
          from-black/60 via-black/20 to-transparent" />

        <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md border border-white/20 px-3 py-1 rounded-full text-xs font-semibold text-white">
          📍 {location}
        </div>

        {onToggleFavorite && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
            aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
            className="absolute top-3 right-3 h-8 w-8 rounded-full bg-white/90 backdrop-blur-md border border-orange-200 flex items-center justify-center text-sm shadow-sm hover:scale-110 transition"
          >
            {isFavorite ? '❤️' : '🤍'}
          </button>
        )}

        {showCrowd && crowdLevel && (
          <div
            className={`absolute bottom-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md ${CROWD_PILL[crowdLevel]}`}
          >
            👥 {crowdLevel} Crowd
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3
            onClick={() => openGoogleMaps(`${name}, ${location}`)}
            className="cursor-pointer text-lg font-bold text-gray-900 group-hover:text-orange-600 transition-colors"
          >
            {name}
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-gray-600 line-clamp-2">
            {description}
          </p>

          {(openingHours || entryFee) && (
            <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-gray-600">
              {openingHours && (
                <span className="rounded-md bg-orange-50 border border-orange-100 px-2 py-0.5">
                  🕒 {openingHours}
                </span>
              )}
              {entryFee && (
                <span className="rounded-md bg-emerald-50 border border-emerald-100 px-2 py-0.5 text-emerald-700">
                  🎟️ {entryFee}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-orange-100 flex items-center justify-between gap-2 text-xs font-medium">
          <button
            type="button"
            onClick={() => openGoogleMaps(`${name}, ${location}`)}
            className="text-orange-600 hover:underline flex items-center gap-1"
          >
            <span>View on Map</span>
            <span>→</span>
          </button>

          {onOpenEngagement && (
            <div className="flex items-center gap-1.5">
              {showCrowd && (
                <button
                  type="button"
                  onClick={() => onOpenEngagement('crowd')}
                  className="rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1 text-orange-700 hover:bg-orange-100 transition"
                >
                  👥 Crowd
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenEngagement('reviews')}
                className="rounded-lg border border-orange-200 bg-white px-2.5 py-1 text-gray-700 hover:bg-orange-50 transition"
              >
                ★ Reviews
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
