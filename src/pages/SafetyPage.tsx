import { useState } from 'react';
import { GlassCard } from '../components/UI';
import { SectionHeader } from '../components/UI';
import { sendEmergencySMS } from '../lib/utils';

export function SafetyPage() {
  const [sosActive, setSosActive] = useState(false);

  const emergencyContacts = [
    { name: 'National Emergency', number: '112', icon: '🆘' },
    { name: 'Police', number: '100', icon: '👮' },
    { name: 'Ambulance', number: '108', icon: '🚑' },
    { name: 'Women Helpline', number: '1091', icon: '👩' },
    { name: 'Coastal Police', number: '112', icon: '🚤' },
    { name: 'Tourist Police', number: '100', icon: '🏛️' },
  ];

  const handleSOS = () => {
    setSosActive(true);
    sendEmergencySMS('EMERGENCY! I need immediate assistance. Requesting help through Karavali Sanchari app.');
  };

  const cancelSOS = () => {
    setSosActive(false);
  };

  return (
    <div className="space-y-8 px-4 md:px-8">
      <SectionHeader
        title="Safety Center"
        subtitle="Your safety is our priority"
        accent="from-red-600 to-orange-500"
      />

      {/* SOS Button */}
      <GlassCard hover={false} className="p-8 text-center border-red-200 bg-red-50/70">
        <div className="text-lg text-gray-700 mb-4">Press and hold in an emergency</div>
        <button
          onClick={sosActive ? cancelSOS : handleSOS}
          className={`w-32 h-32 rounded-full border-4 font-black text-2xl transition-all duration-300 mx-auto flex items-center justify-center ${
            sosActive
              ? 'bg-red-600 border-red-400 text-white scale-110 shadow-lg shadow-red-500/40 animate-pulse'
              : 'bg-red-100 border-red-500 text-red-600 hover:bg-red-200'
          }`}
        >
          SOS
        </button>
        {sosActive && (
          <div className="mt-4">
            <div className="text-red-700 font-semibold animate-pulse">
              Alert sent to emergency contacts & local authorities
            </div>
            <button
              onClick={cancelSOS}
              className="mt-3 text-xs text-gray-600 underline hover:text-gray-900 transition"
            >
              Cancel Alert
            </button>
          </div>
        )}
      </GlassCard>

      {/* Emergency Contacts */}
      <div>
        <h3 className="text-gray-900 font-bold text-xl mb-4">Emergency Contacts</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {emergencyContacts.map((ec) => (
            <GlassCard
              key={ec.name}
              hover={false}
              className="p-4 text-center cursor-pointer group hover:border-orange-400 transition"
              onClick={() => window.open(`tel:${ec.number}`, '_self')}
            >
              <div className="text-2xl mb-2">{ec.icon}</div>
              <div className="text-gray-600 text-xs">{ec.name}</div>
              <div className="text-gray-900 font-bold text-xl mt-1">{ec.number}</div>
              <div className="text-orange-600 font-medium text-xs opacity-0 group-hover:opacity-100 transition mt-2">
                Tap to call
              </div>
            </GlassCard>
          ))}
        </div>
      </div>

      {/* Safety Tips */}
      <div>
        <h3 className="text-gray-900 font-bold text-xl mb-4">Safety Tips</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { icon: '🏖️', title: 'Beach Safety', tip: 'Swim only in designated areas. Check with lifeguards about currents.' },
            { icon: '🚶', title: 'Night Travel', tip: 'Stick to well-lit areas and use official transport apps for late travel.' },
            { icon: '🎒', title: 'Valuables', tip: 'Keep copies of important documents. Use hotel safes when available.' },
            { icon: '🏥', title: 'Health', tip: 'Stay hydrated. Local pharmacies are well-stocked. Know your hotel address.' },
          ].map((item) => (
            <GlassCard key={item.title} hover={false} className="p-5">
              <div className="flex items-start gap-3">
                <span className="text-2xl">{item.icon}</span>
                <div>
                  <div className="text-gray-900 font-semibold">{item.title}</div>
                  <div className="text-gray-600 text-sm mt-1">{item.tip}</div>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>

      {/* Location Sharing */}
      <GlassCard hover={false} className="p-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="text-gray-900 font-bold">Share Your Location</div>
            <div className="text-gray-600 text-sm">Let friends/family track your journey in real-time</div>
          </div>
          <button
            onClick={() => {
              if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition((pos) => {
                  const url = `https://www.google.com/maps?q=${pos.coords.latitude},${pos.coords.longitude}`;
                  navigator.clipboard.writeText(url);
                  alert('Location link copied to clipboard!');
                });
              }
            }}
            className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:opacity-90 transition shadow-sm"
          >
            Share Location
          </button>
        </div>
      </GlassCard>
    </div>
  );
}
