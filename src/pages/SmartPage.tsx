import { useState } from 'react';
import { GlassCard, SectionHeader } from '../components/UI';
import { useLanguageTips } from '../hooks/useData';

export function SmartPage() {
  const [arActive, setArActive] = useState(false);
  const { tips, loading } = useLanguageTips();

  const playPhrase = (language: string, phrase: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(phrase);
      utterance.lang = language === 'Tulu' ? 'kn' : language === 'Kannada' ? 'kn' : language === 'Konkani' ? 'kok' : 'kn';
      utterance.rate = 0.8;
      speechSynthesis.speak(utterance);
    } else {
      alert('Speech synthesis not supported in your browser');
    }
  };

  return (
    <div className="space-y-10 px-4 md:px-8">
      <SectionHeader
        title="Smart Features"
        subtitle="AI-powered tools for modern travelers"
        accent="from-orange-600 to-amber-500"
      />

      {/* Language Tips */}
      <div>
        <h3 className="text-gray-900 font-bold text-xl mb-4">Local Language Tips</h3>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 animate-spin rounded-full border-2 border-orange-200 border-t-orange-600" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tips.map((l) => (
              <GlassCard key={l.id} className="p-5 flex items-center gap-4">
                <div className="text-3xl">{l.icon}</div>
                <div className="flex-1">
                  <div className="text-xs text-gray-500">{l.language}</div>
                  <div className="text-gray-900 font-bold text-lg">{l.phrase}</div>
                  <div className="text-gray-600 text-sm">{l.meaning}</div>
                </div>
                <button
                  onClick={() => playPhrase(l.language, l.phrase)}
                  className="text-xs bg-orange-100 border border-orange-200 text-orange-700 font-medium px-3 py-1.5 rounded-lg hover:bg-orange-200 transition"
                >
                  Play
                </button>
              </GlassCard>
            ))}
          </div>
        )}
      </div>

      {/* AR Monument Guide */}
      <GlassCard hover={false} className="p-6">
        <h3 className="text-gray-900 font-bold text-lg mb-2">AR Monument Guide</h3>
        <p className="text-gray-600 text-sm mb-4">
          Point your camera at any landmark to see AI-powered insights
        </p>
        <div
          onClick={() => setArActive(!arActive)}
          className={`relative rounded-xl overflow-hidden h-48 flex items-center justify-center cursor-pointer transition-all ${
            arActive ? 'border-2 border-orange-500 bg-gray-900' : 'border border-orange-200 bg-orange-50/70'
          }`}
        >
          {arActive ? (
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/60">
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                <div className="border-2 border-orange-400 w-32 h-32 rounded-xl relative">
                  <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-orange-400" />
                  <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-orange-400" />
                  <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-orange-400" />
                  <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-orange-400" />
                  <div className="absolute inset-0 flex items-center justify-center text-3xl">🏛️</div>
                </div>
                <div className="mt-3 bg-black/70 px-3 py-1.5 rounded-lg text-orange-300 text-xs font-mono">
                  Saavira Kambada Basadi · Built 1430 · Vijayanagara Style
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <div className="text-4xl mb-2">📷</div>
              <div className="text-gray-700 text-sm">Tap to activate AR Camera (Demo)</div>
            </div>
          )}
        </div>
        <p className="text-gray-500 text-xs mt-3">
          Note: AR feature is a demo overlay. In production, this would use device camera and ML models.
        </p>
      </GlassCard>

      {/* Smart Travel Tips */}
      <div>
        <h3 className="text-gray-900 font-bold text-xl mb-4">AI Travel Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: '🌤️', title: 'Best Time to Visit', insight: 'October-March offers pleasant weather. Monsoon (June-Sept) is beautiful but heavy rainfall.' },
            { icon: '👗', title: 'What to Wear', insight: 'Light cotton clothes. Temples require modest attire - cover shoulders and knees.' },
            { icon: '📱', title: 'Connectivity', insight: 'Good 4G coverage. Download offline maps. Most cafes offer free WiFi.' },
          ].map((item) => (
            <GlassCard key={item.title} hover={false} className="p-5">
              <div className="text-2xl mb-3">{item.icon}</div>
              <div className="text-gray-900 font-semibold">{item.title}</div>
              <div className="text-gray-600 text-sm mt-2">{item.insight}</div>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
}
