import { useState, useEffect } from 'react';
import { openGoogleMaps } from '../lib/utils';

interface DestinationCardProps {
  name: string;
  description: string;
  location: string;
  image: string;
  onlineImage?: string;
}

export function DestinationCard({
  name,
  description,
  location,
  image,
  onlineImage,
}: DestinationCardProps) {
  const [currentSrc, setCurrentSrc] = useState(image);
  const [failedOnce, setFailedOnce] = useState(false);

  useEffect(() => {
    setCurrentSrc(image);
    setFailedOnce(false);
  }, [image]);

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
      onClick={() => openGoogleMaps(`${name}, ${location}`)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openGoogleMaps(`${name}, ${location}`);
        }
      }}
      role="button"
      tabIndex={0}
      className="group cursor-pointer overflow-hidden rounded-2xl
        border border-orange-200/80 bg-white shadow-sm
        transition-all duration-300 hover:-translate-y-1
        hover:border-orange-400 hover:shadow-xl hover:shadow-orange-500/10"
    >
      <div className="relative h-56 overflow-hidden bg-orange-100">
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
      </div>

      <div className="p-5">
        <h3 className="text-lg font-bold text-gray-900
          group-hover:text-orange-600 transition-colors">
          {name}
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-gray-600 line-clamp-2">
          {description}
        </p>

        <div className="mt-4 flex items-center justify-between
          text-sm text-orange-600 font-medium">
          <span>View on Map</span>
          <span className="transition-transform
            group-hover:translate-x-1">→</span>
        </div>
      </div>
    </article>
  );
}
