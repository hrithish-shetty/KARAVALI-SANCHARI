import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { ADMIN_EMAIL } from '../lib/supabase';

interface AdminLoginPageProps {
  onBackToSite: () => void;
}

export function AdminLoginPage({ onBackToSite }: AdminLoginPageProps) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail !== ADMIN_EMAIL) {
      setError(`Access denied. Only ${ADMIN_EMAIL} is authorized for the Admin Portal.`);
      return;
    }

    if (!password) {
      setError('Please enter your admin password.');
      return;
    }

    setLoading(true);
    try {
      const { error: signInError } = await signIn(normalizedEmail, password);
      if (signInError) {
        setError(signInError.message);
      }
    } catch {
      setError('Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Subtle Background Glow */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-24 left-1/3 h-96 w-96 rounded-full bg-orange-600/15 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md space-y-6">
        {/* Header / Brand */}
        <div className="text-center space-y-2">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3.5 py-1 text-xs font-semibold text-orange-300">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
            Restricted Admin Portal
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white">
            Karavali Sanchari
          </h1>
          <p className="text-xs text-slate-400">
            Content Management &amp; Moderation Console
          </p>
        </div>

        {/* Login Card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-7 shadow-2xl backdrop-blur-xl">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-white">Admin Sign In</h2>
            <p className="mt-1 text-xs text-slate-400">
              Authorized account: <span className="font-mono text-orange-300">{ADMIN_EMAIL}</span>
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={ADMIN_EMAIL}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 pr-16 text-sm text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400 hover:text-orange-300"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:from-orange-600 hover:to-amber-600 disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Sign In to Admin Portal'}
            </button>
          </form>
        </div>

        {/* Footer Link */}
        <div className="text-center">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onBackToSite();
            }}
            className="text-xs font-medium text-slate-400 hover:text-orange-300 transition"
          >
            ← Return to Karavali Sanchari
          </a>
        </div>
      </div>
    </div>
  );
}
