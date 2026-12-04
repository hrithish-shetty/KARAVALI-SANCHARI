import { useState } from 'react';
import { GlassCard, SectionHeader } from '../components/UI';

export interface StudentVerificationData {
  name: string;
  age: string;
  email: string;
  phone: string;
  registerNumber: string;
}

interface StudentVerificationPageProps {
  initialData?: StudentVerificationData | null;
  onBack: () => void;
  onVerified: (data: StudentVerificationData) => void;
}

export function StudentVerificationPage({
  initialData,
  onBack,
  onVerified,
}: StudentVerificationPageProps) {
  const [name, setName] = useState(initialData?.name || '');
  const [age, setAge] = useState(initialData?.age || '');
  const [email, setEmail] = useState(initialData?.email || '');
  const [phone, setPhone] = useState(initialData?.phone || '');
  const [registerNumber, setRegisterNumber] = useState(initialData?.registerNumber || '');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const numericAge = Number(age);
    const trimmedEmail = email.trim();
    const digitsOnlyPhone = phone.replace(/\D/g, '');
    const trimmedReg = registerNumber.trim().toUpperCase();

    if (trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!Number.isInteger(numericAge) || numericAge < 15 || numericAge > 100) {
      setError('Please enter a valid age between 15 and 100.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid student email address.');
      return;
    }
    if (digitsOnlyPhone.length < 10 || digitsOnlyPhone.length > 13) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (trimmedReg.length < 4) {
      setError('Please enter a valid Register Number / USN.');
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      onVerified({
        name: trimmedName,
        age: String(numericAge),
        email: trimmedEmail,
        phone: phone.trim(),
        registerNumber: trimmedReg,
      });
    }, 600);
  };

  return (
    <div className="space-y-8 px-4 md:px-8 max-w-2xl mx-auto">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-orange-600 hover:text-orange-700 transition"
      >
        ← Back to Student Offers
      </button>

      <SectionHeader
        title="Student Verification"
        subtitle="Enter your student details to unlock exclusive Coastal Karnataka discounts"
        accent="from-orange-600 to-amber-500"
      />

      <GlassCard hover={false} className="p-6 md:p-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-5 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 text-xs font-semibold mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              required
              className="w-full bg-orange-50/70 border border-orange-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 outline-none text-sm focus:border-orange-500 transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 text-xs font-semibold mb-1.5">
                Age
              </label>
              <input
                type="number"
                min={15}
                max={100}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g. 20"
                required
                className="w-full bg-orange-50/70 border border-orange-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 outline-none text-sm focus:border-orange-500 transition"
              />
            </div>

            <div>
              <label className="block text-gray-700 text-xs font-semibold mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +91 9876543210"
                required
                className="w-full bg-orange-50/70 border border-orange-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 outline-none text-sm focus:border-orange-500 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-700 text-xs font-semibold mb-1.5">
              Student Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@college.edu.in"
              required
              className="w-full bg-orange-50/70 border border-orange-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 outline-none text-sm focus:border-orange-500 transition"
            />
          </div>

          <div>
            <label className="block text-gray-700 text-xs font-semibold mb-1.5">
              Register Number / USN
            </label>
            <input
              type="text"
              value={registerNumber}
              onChange={(e) => setRegisterNumber(e.target.value)}
              placeholder="e.g. 4NM22CS001"
              required
              className="w-full bg-orange-50/70 border border-orange-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 outline-none text-sm uppercase focus:border-orange-500 transition"
            />
          </div>

          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onBack}
              className="px-5 py-3 rounded-xl border border-orange-200 bg-white text-gray-700 text-sm font-semibold hover:bg-orange-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 py-3 rounded-xl font-semibold text-sm transition shadow-sm disabled:opacity-50"
            >
              {submitting ? 'Verifying...' : 'Submit & Verify Student'}
            </button>
          </div>
        </form>
      </GlassCard>
    </div>
  );
}
