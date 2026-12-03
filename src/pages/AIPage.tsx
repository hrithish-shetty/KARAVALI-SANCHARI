import { useState, useEffect, useRef } from 'react';
import { GlassCard, SectionHeader } from '../components/UI';
import { useSavedTrips } from '../hooks/useData';
import { generateAIResponse } from '../lib/utils';

export function AIPage() {
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: "Hey! I'm Namma Javanye — your personal Tulunadu travel companion. Tell me where you want to go and I'll craft the perfect itinerary. Try: *Plan a day trip to Karkala* or *Best seafood in Mangalore*",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { trips, createTrip } = useSavedTrips();
  const chatRef = useRef<HTMLDivElement>(null);

  const sendMessage = async () => {
    if (!input.trim()) return;

    setMessages((prev) => [...prev, { role: 'user', text: input }]);
    setInput('');
    setLoading(true);

    setTimeout(() => {
      const response = generateAIResponse(input);
      setMessages((prev) => [...prev, { role: 'ai', text: response }]);
      setLoading(false);
    }, 1200);
  };

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSaveTrip = async () => {
    try {
      await createTrip({
        user_id: null,
        name: 'Custom Itinerary',
        city: 'Mangalore',
        days: 2,
        itinerary: { notes: messages.map((m) => m.text).join('\n') },
      });
    } catch (error) {
      console.error('Failed to save trip:', error);
    }
  };

  return (
    <div className="space-y-8 px-4 md:px-8">
      <SectionHeader
        title="Namma Javanye AI Planner"
        subtitle="Powered by Karavali Sanchari Intelligence"
        accent="from-orange-600 to-amber-500"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chat Interface */}
        <div className="lg:col-span-2">
          <GlassCard hover={false} className="flex flex-col h-[500px]">
            {/* Header */}
            <div className="p-4 border-b border-orange-200/80 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 text-white flex items-center justify-center text-sm shadow-sm">
                🤖
              </div>
              <div>
                <div className="text-gray-900 font-semibold text-sm">Namma Javanye AI</div>
                <div className="text-emerald-600 text-xs flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block" /> Online
                </div>
              </div>
            </div>

            {/* Messages */}
            <div ref={chatRef} className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-orange-600 text-white rounded-br-sm shadow-sm'
                        : 'bg-orange-50 border border-orange-200/70 text-gray-800 rounded-bl-sm'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-orange-50 border border-orange-200/70 px-4 py-3 rounded-2xl rounded-bl-sm">
                    <div className="flex gap-1">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className="w-1.5 h-1.5 bg-orange-400 rounded-full animate-bounce"
                          style={{ animationDelay: `${i * 0.15}s` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-orange-200/80">
              <div className="flex gap-2">
                <input
                  className="flex-1 bg-orange-50/70 border border-orange-200 rounded-xl px-4 py-2.5 text-gray-900 placeholder-gray-400 outline-none text-sm focus:border-orange-500 transition"
                  placeholder="Ask about any place..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                />
                <button
                  onClick={sendMessage}
                  className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:opacity-90 transition shadow-sm"
                >
                  ↑
                </button>
              </div>
              <div className="flex gap-2 mt-2 flex-wrap">
                {['1-day Moodbidri', 'Udupi food spots', 'Cheap transport to Karkala'].map((s) => (
                  <button
                    key={s}
                    onClick={() => setInput(s)}
                    className="text-xs bg-orange-50 border border-orange-200 text-gray-700 px-2.5 py-1 rounded-lg hover:bg-orange-100 transition"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Saved Trips */}
        <div className="space-y-4">
          <h3 className="text-gray-900 font-bold text-lg">Saved Trips</h3>
          {trips.length === 0 ? (
            <GlassCard hover={false} className="p-4 text-center text-gray-500">
              <div className="text-2xl mb-2">📭</div>
              <div className="text-sm">No saved trips yet</div>
              <div className="text-xs mt-1">Chat with Namma Javanye AI to create an itinerary</div>
            </GlassCard>
          ) : (
            trips.map((trip) => (
              <GlassCard key={trip.id} className="p-4">
                <div className="text-gray-900 font-semibold">{trip.name}</div>
                <div className="text-gray-500 text-xs mt-1">
                  {trip.days} day · {trip.city}
                </div>
                <div className="text-gray-500 text-xs mt-1">
                  Created {new Date(trip.created_at).toLocaleDateString()}
                </div>
                <div className="flex gap-2 mt-3">
                  <button className="flex-1 text-xs bg-orange-100 border border-orange-200 text-orange-700 font-medium py-1.5 rounded-lg hover:bg-orange-200 transition">
                    View
                  </button>
                  <button className="flex-1 text-xs bg-orange-50 border border-orange-200 text-gray-700 py-1.5 rounded-lg hover:bg-orange-100 transition">
                    Share
                  </button>
                </div>
              </GlassCard>
            ))
          )}
          <GlassCard className="p-4 border-dashed border-orange-300 text-center cursor-pointer hover:bg-orange-50 transition" onClick={handleSaveTrip}>
            <div className="text-orange-600 font-medium text-sm">+ Save Current Conversation as Trip</div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
