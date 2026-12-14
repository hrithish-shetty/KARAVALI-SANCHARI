import { useState, useEffect } from 'react';
import { GlassCard, Badge, SectionHeader } from '../components/UI';
import { useCrowdReports, useWeather } from '../hooks/useData';
import { formatTime, getCurrentLocation } from '../lib/utils';

export function DashboardPage() {
  const [time, setTime] = useState(new Date());
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationLoading, setLocationLoading] = useState(true);

  const { weather } = useWeather();
  const { reports } = useCrowdReports();

  // Live Clock
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Live Location Fetch
  useEffect(() => {
    async function fetchLiveLocation() {
      try {
        const coords = await getCurrentLocation();
        setLocation(coords);
      } catch {
        console.error("Could not fetch live location");
      } finally {
        setLocationLoading(false);
      }
    }
    fetchLiveLocation();
  }, []);

  return (
    <div className="space-y-8 px-4 md:px-8">
      <SectionHeader
        title="Live Dashboard"
        subtitle={`${formatTime(time)} · Live data for Coastal Karnataka`}
        accent="from-orange-600 to-amber-500"
      />

      {/* Live GPS Location */}
      <GlassCard className="p-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4 w-full">
          <div className="text-4xl">📍</div>
          <div className="flex-1">
            <div className="text-gray-900 font-bold text-lg">Current Coordinates</div>
            {locationLoading ? (
              <div className="text-orange-600 animate-pulse text-sm">Acquiring GPS signal...</div>
            ) : location ? (
              <div className="text-emerald-700 text-sm font-mono bg-emerald-50 border border-emerald-200 inline-block px-3 py-1 rounded mt-1">
                Lat: {location.latitude.toFixed(4)}, Lng: {location.longitude.toFixed(4)}
              </div>
            ) : (
              <div className="text-red-600 text-sm">Location access denied or unavailable</div>
            )}
          </div>
          <div className="text-right hidden md:block border-l border-orange-200 pl-6">
            <div className="text-gray-900 font-mono text-2xl font-bold">{formatTime(time)}</div>
            <div className="text-gray-500 text-xs">Local Time</div>
          </div>
        </div>
      </GlassCard>

      {/* Weather Card */}
      <GlassCard hover={false} className="p-6">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-1">
            <div className="text-6xl font-black text-orange-600">{weather.temp}°C</div>
            <div className="text-gray-700 font-medium">{weather.condition}</div>
            <div className="flex gap-4 mt-3 text-sm text-gray-600">
              <span>💧 {weather.humidity}%</span>
              <span>🌬️ {weather.wind}</span>
            </div>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {weather.forecast.map((d) => (
              <div key={d.day} className="text-center min-w-[60px] bg-orange-50/80 border border-orange-200/70 rounded-xl p-3">
                <div className="text-gray-600 text-xs">{d.day}</div>
                <div className="text-xl my-1">{d.icon}</div>
                <div className="text-gray-900 text-xs font-bold">{d.high}°</div>
                <div className="text-gray-500 text-xs">{d.low}°</div>
              </div>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Sunrise', value: '6:12 AM', icon: '🌅' },
          { label: 'Sunset', value: '6:47 PM', icon: '🌇' },
          { label: 'AQI', value: '72 (Moderate)', icon: '🌡️' },
          { label: 'UV Index', value: '8 (High)', icon: '☀️' },
        ].map((stat) => (
          <GlassCard key={stat.label} hover={false} className="p-4 text-center">
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className="text-gray-900 font-bold">{stat.value}</div>
            <div className="text-gray-500 text-xs">{stat.label}</div>
          </GlassCard>
        ))}
      </div>

      {/* Live Crowd Reports Feed */}
      <GlassCard hover={false} className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-gray-900 font-bold text-lg">Live Crowd Reports</h3>
            <p className="text-gray-500 text-xs">Community updates from coastal hotspots (auto-expire in 4 hours)</p>
          </div>
          <Badge color="amber">{reports.length} Active</Badge>
        </div>

        {reports.length === 0 ? (
          <div className="text-center py-6 text-sm text-gray-500">
            No active crowd reports right now. Submit one from the Explore page!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {reports.slice(0, 6).map((report) => (
              <div
                key={report.id}
                className="rounded-xl border border-orange-200 bg-orange-50/40 p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-gray-900 truncate">{report.place_name}</span>
                  <Badge
                    color={
                      report.crowd_level === 'Low'
                        ? 'emerald'
                        : report.crowd_level === 'Moderate'
                          ? 'amber'
                          : 'rose'
                    }
                  >
                    {report.crowd_level}
                  </Badge>
                </div>
                <div className="text-xs text-gray-600">
                  📍 {report.city} · Wait: {report.waiting_time || 'N/A'}
                </div>
                {report.notes && <p className="text-xs text-gray-700 line-clamp-2">{report.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}