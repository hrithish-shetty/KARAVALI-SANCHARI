import { useState } from 'react';
import { GlassCard, Badge, SectionHeader } from '../components/UI';
import { useCities, useExperiences } from '../hooks/useData';
import { openGoogleMaps } from '../lib/utils';

interface HomePageProps {
  onNavigate: (page: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const [searchDest, setSearchDest] = useState('');
  const [searchInterest, setSearchInterest] = useState('');
  const [activeInterest, setActiveInterest] = useState('All');
  const interests = ['All', 'Food', 'Culture', 'Spiritual', 'Beaches', 'Heritage'];

  const { cities, loading: citiesLoading } = useCities();
  const { experiences, loading: expLoading } = useExperiences();

  // City images mapping
  const cityImages: Record<string, string> = {
    'Moodbidri': '/images/cities/moodbidri.jpg',
    'Udupi': '/images/cities/udupi.jpg',
    'Mangalore': '/images/cities/mangalore.jpg',
    'Karkala': '/images/cities/karkala.jpg',
  };

  // Experience images mapping
  const experienceImages: Record<string, string> = {
    'Panambur Beach Sunset & Surfing': '/images/explore/panambur-beach.jpg',
    'Krishna Mutt Darshan': '/images/explore/krishna-mutt.jpg',
    'Saavira Kambada Basadi Walk': '/images/explore/saavira-kambada.jpg',
    'Gomateshwara Hill Climb': '/images/explore/gomateshwara.jpg',
    'Pili Vesha (Tiger Dance) Workshop': '/images/explore/pili-vesha.jpg',
    'Malpe to St. Marys Island Ferry': '/images/explore/malpe-island.jpg',
  };

  return (
    <div className="space-y-20">
      {/* Hero Section */}
      <div className="relative min-h-[85vh] flex flex-col items-center justify-center text-center px-4 overflow-hidden">
        {/* Status Badge */}
        <div className="relative mb-6 inline-flex items-center gap-2 bg-white/90 border border-orange-200 shadow-sm rounded-full px-4 py-1.5 text-sm text-orange-700 font-medium">
          <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
          AI-Powered Tulunadu Travel Intelligence
        </div>

        {/* Main Heading */}
        <h1 className="relative text-6xl md:text-8xl font-black tracking-tight mb-4">
          <span className="bg-gradient-to-br from-orange-600 via-orange-500 to-amber-500 bg-clip-text text-transparent">
            Coastal
          </span>
          <br />
          <span className="text-gray-900">Karnataka Like a</span>
          <span className="bg-gradient-to-r from-orange-600 to-amber-500 bg-clip-text text-transparent">
            {' '}Local
          </span>
        </h1>

        {/* Subtitle */}
        <p className="relative text-gray-600 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
          Karavali Sanchari connects you with authentic coastal experiences, AI-crafted itineraries, and a
          community of explorers navigating Mangalore, Udupi, and beyond.
        </p>

        {/* Search Box */}
        <div className="relative w-full max-w-2xl">
          <GlassCard className="p-2" hover={false}>
            <div className="flex flex-col md:flex-row gap-2">
              <div className="flex-1 flex items-center gap-3 bg-orange-50/80 border border-orange-200/70 rounded-xl px-4 py-3">
                <span className="text-orange-500">📍</span>
                <input
                  className="bg-transparent text-gray-900 placeholder-gray-400 outline-none w-full text-sm"
                  placeholder="Where to? Mangalore, Moodbidri..."
                  value={searchDest}
                  onChange={(e) => setSearchDest(e.target.value)}
                />
              </div>
              <div className="flex-1 flex items-center gap-3 bg-orange-50/80 border border-orange-200/70 rounded-xl px-4 py-3">
                <span className="text-orange-500">✨</span>
                <input
                  className="bg-transparent text-gray-900 placeholder-gray-400 outline-none w-full text-sm"
                  placeholder="Interests: Food, Beaches..."
                  value={searchInterest}
                  onChange={(e) => setSearchInterest(e.target.value)}
                />
              </div>
              <button
                onClick={() => onNavigate('explore')}
                className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold px-6 py-3 rounded-xl transition-all duration-200 text-sm whitespace-nowrap shadow-sm"
              >
                Explore →
              </button>
            </div>
          </GlassCard>
        </div>

        {/* Interest Tags */}
        <div className="relative flex flex-wrap justify-center gap-2 mt-6">
          {interests.map((i) => (
            <button
              key={i}
              onClick={() => setActiveInterest(i)}
              className={`px-4 py-1.5 rounded-full text-sm transition-all duration-200 border ${
                activeInterest === i
                  ? 'bg-orange-600 border-orange-600 text-white shadow-sm'
                  : 'bg-white/90 border-orange-200 text-gray-700 hover:bg-orange-50'
              }`}
            >
              {i === 'Food' ? '🍛' : i === 'Culture' ? '🎭' : i === 'Spiritual' ? '🛕' : i === 'Beaches' ? '🌊' : i === 'Heritage' ? '🏛️' : ''} {i}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Destinations */}
      <div className="px-4 md:px-8">
        <SectionHeader
          title="Featured Destinations"
          subtitle="Heart of Coastal Karnataka"
          accent="from-orange-600 to-amber-500"
        />

        {citiesLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 animate-spin rounded-full border-2 border-orange-200 border-t-orange-600" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {cities.map((city) => (
              <GlassCard
                key={city.id}
                className="p-4 group overflow-hidden"
                onClick={() => openGoogleMaps(city.name, city.latitude || undefined, city.longitude || undefined)}
              >
                <div className="relative h-36 w-full rounded-xl overflow-hidden mb-3 bg-orange-100">
                  <img
                    src={cityImages[city.name] || '/images/explore-fallback.jpg'}
                    alt={city.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = '/images/explore-fallback.jpg';
                    }}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="text-gray-900 font-bold text-lg">{city.name}</div>
                <div className="text-gray-500 text-xs mb-2">{city.state}</div>
                <div className="flex items-center justify-between">
                  <Badge color="amber">{city.tag}</Badge>
                  <span className="text-orange-600 text-xs font-mono font-semibold">{city.temp}</span>
                </div>
                <div className="mt-2 text-xs text-gray-500">
                  Vibe: <span className="text-gray-700 font-medium">{city.vibe}</span>
                </div>
                <div className="mt-3 text-xs text-orange-600 font-medium opacity-0 group-hover:opacity-100 transition">
                  Tap to open in Google Maps →
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>

      {/* Trending Experiences */}
      <div className="px-4 md:px-8">
        <SectionHeader
          title="Trending Experiences"
          subtitle="What travelers are loving right now"
          accent="from-orange-600 to-orange-400"
        />

        {expLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 animate-spin rounded-full border-2 border-orange-200 border-t-orange-600" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {experiences.slice(0, 6).map((exp) => (
              <GlassCard
                key={exp.id}
                className="p-4 group overflow-hidden"
                onClick={() => {
                  if (exp.google_maps_url) {
                    openGoogleMaps(exp.title, exp.latitude || undefined, exp.longitude || undefined);
                  } else {
                    openGoogleMaps(exp.title);
                  }
                }}
              >
                <div className="relative h-40 w-full rounded-xl overflow-hidden mb-3 bg-orange-100">
                  <img
                    src={experienceImages[exp.title] || '/images/explore-fallback.jpg'}
                    alt={exp.title}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = '/images/explore-fallback.jpg';
                    }}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div>
                  <div className="text-gray-900 font-semibold text-sm">{exp.title}</div>
                  <div className="text-gray-500 text-xs mb-1">{exp.category}</div>
                  <div className="flex items-center text-orange-500 text-xs">
                    {'★'.repeat(Math.floor(exp.rating))}
                    <span className="text-gray-600 ml-1">{exp.rating}</span>
                    <span className="text-gray-500 ml-2">({exp.reviews_count} reviews)</span>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge color="emerald">{exp.category}</Badge>
                    {exp.duration && <span className="text-gray-500 text-xs">{exp.duration}</span>}
                    {exp.price && (
                      <span className="text-orange-600 text-xs font-bold ml-auto">{exp.price}</span>
                    )}
                  </div>
                </div>
                <div className="mt-3 text-xs text-orange-600 font-medium opacity-0 group-hover:opacity-100 transition">
                  View on Google Maps →
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="px-4 md:px-8 pb-8">
        <SectionHeader
          title="Quick Actions"
          subtitle="Everything you need for your trip"
          accent="from-orange-600 to-amber-500"
        />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: '🗺️', title: 'Open Map', page: 'map' },
            { icon: '🤖', title: 'AI Planner', page: 'ai' },
            { icon: '🛺', title: 'Transport', page: 'transport' },
            { icon: '🛡️', title: 'Safety', page: 'safety' },
          ].map((action) => (
            <GlassCard
              key={action.page}
              className="p-5 text-center"
              onClick={() => onNavigate(action.page)}
            >
              <div className="text-3xl mb-2">{action.icon}</div>
              <div className="text-gray-900 font-semibold text-sm">{action.title}</div>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
}
