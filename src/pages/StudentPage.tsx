import { useState } from 'react';
import { GlassCard, SectionHeader } from '../components/UI';
import { useStudentDeals } from '../hooks/useData';
import { openBookingSite } from '../lib/utils';
import {
  StudentVerificationPage,
  type StudentVerificationData,
} from './StudentVerificationPage';

const STORAGE_KEY = 'karavali_student_verification';

function loadSavedVerification(): StudentVerificationData | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StudentVerificationData) : null;
  } catch {
    return null;
  }
}

export function StudentPage() {
  const [studentData, setStudentData] = useState<StudentVerificationData | null>(
    loadSavedVerification
  );
  const [showVerificationPage, setShowVerificationPage] = useState(false);
  const { deals, loading } = useStudentDeals();

  const verified = studentData !== null;

  const handleVerified = (data: StudentVerificationData) => {
    setStudentData(data);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota/privacy mode errors
    }
    setShowVerificationPage(false);
  };

  if (showVerificationPage) {
    return (
      <StudentVerificationPage
        initialData={studentData}
        onBack={() => setShowVerificationPage(false)}
        onVerified={handleVerified}
      />
    );
  }

  return (
    <div className="space-y-8 px-4 md:px-8">
      <SectionHeader
        title="Student Offers"
        subtitle="Travel smart on a student budget"
        accent="from-orange-600 to-amber-500"
      />

      {/* Verification Card */}
      {!verified ? (
        <GlassCard hover={false} className="p-6 border-orange-300">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="text-4xl">🎓</div>
            <div className="flex-1">
              <div className="text-gray-900 font-bold text-lg">Verify Student Status</div>
              <div className="text-gray-600 text-sm">
                Complete student verification to unlock exclusive local discounts
              </div>
            </div>
            <button
              onClick={() => setShowVerificationPage(true)}
              className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:opacity-90 transition shadow-sm"
            >
              Verify Now
            </button>
          </div>
        </GlassCard>
      ) : (
        <GlassCard hover={false} className="p-4 border-emerald-300 bg-emerald-50">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-2xl">✅</span>
              <div>
                <div className="text-emerald-800 font-semibold">
                  Student verified! All discounts unlocked.
                </div>
                <div className="text-emerald-700 text-xs mt-0.5">
                  {studentData.name} · USN/Reg: {studentData.registerNumber} · {studentData.email}
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowVerificationPage(true)}
              className="text-xs text-emerald-800 underline hover:text-emerald-950 self-start sm:self-center"
            >
              Edit Details
            </button>
          </div>
        </GlassCard>
      )}

      {/* Student Deals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <div className="col-span-full flex justify-center py-12">
            <div className="w-8 h-8 animate-spin rounded-full border-2 border-orange-200 border-t-orange-600" />
          </div>
        ) : (
          deals.map((deal) => (
            <GlassCard key={deal.id} className="p-5 flex items-center gap-4">
              <div className="text-3xl">{deal.icon}</div>
              <div className="flex-1">
                <div className="text-gray-900 font-bold">{deal.brand}</div>
                <div className="text-gray-500 text-xs">{deal.deal_type}</div>
                <div className="text-orange-600 font-bold text-lg mt-1">{deal.discount}</div>
                {deal.description && (
                  <div className="text-gray-600 text-xs mt-1">{deal.description}</div>
                )}
              </div>
              <button
                onClick={() => deal.website_url && openBookingSite(deal.website_url)}
                disabled={!verified || !deal.website_url}
                className={`text-xs px-3 py-1.5 rounded-lg transition ${
                  verified && deal.website_url
                    ? 'bg-orange-100 border border-orange-300 text-orange-700 font-medium hover:bg-orange-200'
                    : 'bg-orange-50 border border-orange-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                {verified ? 'Claim' : 'Locked 🔒'}
              </button>
            </GlassCard>
          ))
        )}
      </div>

      {/* Student Tips */}
      <GlassCard hover={false} className="p-6">
        <h3 className="text-gray-900 font-bold text-lg mb-4">Student Travel Tips</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
          <div className="flex items-start gap-2">
            <span className="text-orange-500">💰</span>
            <span>Use KSRTC student passes for unlimited travel across Karnataka</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-orange-500">🍽️</span>
            <span>College canteens and local mess halls offer thalis for under ₹80</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-orange-500">🎟️</span>
            <span>BookMyShow offers student discounts on movie tickets with valid ID</span>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
