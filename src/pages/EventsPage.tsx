import { useState } from 'react';
import { GlassCard, Badge, SectionHeader } from '../components/UI';
import { useEvents, useCities } from '../hooks/useData';

export function EventsPage() {
  const [selectedType, setSelectedType] = useState('All');
  const { events, loading } = useEvents();
  const { cities } = useCities();

  const types = ['All', 'Cultural', 'Traditional', 'Spiritual', 'Art & Culture'];
  const filtered = selectedType === 'All' ? events : events.filter((e) => e.event_type === selectedType);

  const getCityName = (cityId: string) => {
    const city = cities.find((c) => c.id === cityId);
    return city?.name || 'Mangalore';
  };

  return (
    <div className="space-y-8 px-4 md:px-8">
      <SectionHeader
        title="Culture & Events"
        subtitle="Festivals, traditions & local celebrations"
        accent="from-orange-600 to-amber-500"
      />

      {/* Filter Buttons */}
      <div className="flex flex-wrap gap-2">
        {types.map((t) => (
          <button
            key={t}
            onClick={() => setSelectedType(t)}
            className={`px-4 py-1.5 rounded-full text-sm border transition ${
              selectedType === t
                ? 'bg-orange-600 border-orange-600 text-white shadow-sm'
                : 'bg-white border-orange-200 text-gray-700 hover:bg-orange-50'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Events Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 animate-spin rounded-full border-2 border-orange-200 border-t-orange-600" />
        </div>
      ) : filtered.length === 0 ? (
        <GlassCard hover={false} className="p-8 text-center text-gray-500">
          <div className="text-3xl mb-3">🎭</div>
          <div>No events found for this category</div>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((event) => (
            <GlassCard key={event.id} className="p-5 group">
              <div className="text-4xl mb-3">{event.icon}</div>
              <div className="text-gray-900 font-bold">{event.name}</div>
              <div className="text-gray-500 text-xs mt-1">{getCityName(event.city_id)}</div>
              {event.description && (
                <div className="text-gray-600 text-sm mt-2">{event.description}</div>
              )}
              <div className="flex items-center justify-between mt-3">
                <Badge color="rose">{event.event_type}</Badge>
                <span className="text-orange-600 text-xs font-mono font-semibold">{event.event_date}</span>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => {
                    window.open(`https://www.google.com/search?q=${encodeURIComponent(event.name + ' ' + getCityName(event.city_id))}`, '_blank');
                  }}
                  className="flex-1 bg-orange-50 hover:bg-orange-100 border border-orange-200 text-gray-700 text-xs py-2 rounded-lg transition"
                >
                  Learn More
                </button>
                <button
                  onClick={() => {
                    // Add to calendar logic
                    const googleCalUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.name)}&details=${encodeURIComponent(event.description || '')}&location=${encodeURIComponent(getCityName(event.city_id))}`;
                    window.open(googleCalUrl, '_blank');
                  }}
                  className="flex-1 bg-orange-600 hover:bg-orange-700 border border-orange-600 text-white font-medium text-xs py-2 rounded-lg transition"
                >
                  Add to Calendar
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {/* Upcoming Highlights */}
      <GlassCard hover={false} className="p-6">
        <h3 className="text-gray-900 font-bold text-lg mb-4">Upcoming Highlights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="text-gray-600 text-sm">
            <span className="text-orange-600 font-semibold block mb-1">Mangaluru Dasara</span>
            The grandest Dasara procession outside Mysore, featuring the famous Pili Vesha (Tiger Dance) troupes.
          </div>
          <div className="text-gray-600 text-sm">
            <span className="text-orange-600 font-semibold block mb-1">St. Mary's Island</span>
            Best visited during October-February when seas are calm for ferry rides.
          </div>
          <div className="text-gray-600 text-sm">
            <span className="text-orange-600 font-semibold block mb-1">Alva's Virasat</span>
            Annual cultural festival in Moodbidri featuring classical music and dance performances.
          </div>
          <div className="text-gray-600 text-sm">
            <span className="text-orange-600 font-semibold block mb-1">Kambala Season</span>
            Traditional buffalo races held in muddy tracks between November and March.
          </div>
          <div className="text-gray-600 text-sm">
            <span className="text-orange-600 font-semibold block mb-1">Moodbidri Ganeshotsava</span>
            A vibrant, 5-day celebration featuring elaborate idol installations, cultural programs, and a grand immersion procession.
          </div>
        </div>
      </GlassCard>
    </div>
  );
}