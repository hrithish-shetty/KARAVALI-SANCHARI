import { useState } from 'react';
import { GlassCard } from '../components/UI';
import { useAuth, type OtpProvider } from '../hooks/useAuth';
import { ADMIN_EMAIL } from '../lib/supabase';

type AuthMode = 'login' | 'signup' | 'reset';
type ResetStep = 'email' | 'otp' | 'newPassword';

interface AuthPageProps {
  onSuccess: () => void;
  isAdminPortal?: boolean;
}

export function AuthPage({ onSuccess, isAdminPortal = false }: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [resetStep, setResetStep] = useState<ResetStep>('email');
  const [email, setEmail] = useState(isAdminPortal ? ADMIN_EMAIL : '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [otp, setOtp] = useState('');
  const [otpToken, setOtpToken] = useState<string | undefined>(undefined);
  const [verifiedToken, setVerifiedToken] = useState<string | undefined>(undefined);
  const [otpProvider, setOtpProvider] = useState<OtpProvider>('email-api');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const {
    signIn,
    signUp,
    signInWithOAuth,
    signOut,
    sendResetOtp,
    verifyResetOtp,
    completePasswordReset,
    setResettingPassword,
  } = useAuth();

  const handleOAuthLogin = async (provider: 'google' | 'github') => {
    setError(null);
    setMessage(null);

    if (isAdminPortal && email.trim().toLowerCase() !== ADMIN_EMAIL) {
      setError(`Admin portal access is restricted exclusively to ${ADMIN_EMAIL}.`);
      return;
    }

    setLoading(true);
    const { error: oauthError } = await signInWithOAuth(provider);
    if (oauthError) {
      setError(oauthError.message);
    }
    setLoading(false);
  };

  const resetFormState = (nextMode: AuthMode) => {
    setMode(nextMode);
    setResetStep('email');
    setError(null);
    setMessage(null);
    setPassword('');
    setConfirmPassword('');
    setOtp('');
    setOtpToken(undefined);
    setVerifiedToken(undefined);
  };

  const handleBackToSignIn = async () => {
    if (resetStep === 'newPassword' && otpProvider === 'supabase') {
      await signOut();
    }
    setResettingPassword(false);
    resetFormState('login');
  };

  const handleSendOtp = async () => {
    setError(null);
    setMessage(null);

    if (isAdminPortal && email.trim().toLowerCase() !== ADMIN_EMAIL) {
      setError(`Admin portal access is restricted exclusively to ${ADMIN_EMAIL}.`);
      return;
    }

    setLoading(true);
    try {
      const res = await sendResetOtp(email);
      if (res.error) {
        setError(res.error.message);
      } else {
        setOtpToken(res.otpToken);
        setOtpProvider(res.provider || 'email-api');
        setResetStep('otp');
        setOtp('');
        setMessage(`A 6-digit OTP has been sent to ${email.trim().toLowerCase()}.`);
      }
    } catch {
      setError('Failed to send OTP. Please try again.');
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (isAdminPortal && email.trim().toLowerCase() !== ADMIN_EMAIL) {
      setError(`Admin portal access is restricted exclusively to ${ADMIN_EMAIL}.`);
      return;
    }

    setLoading(true);

    try {
      if (mode === 'login') {
        const { error } = await signIn(email, password);
        if (error) {
          setError(error.message);
        } else {
          onSuccess();
        }
      } else if (mode === 'signup') {
        if (password !== confirmPassword) {
          setError('Passwords do not match');
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          setError('Password must be at least 6 characters');
          setLoading(false);
          return;
        }
        const { error, hasSession } = await signUp(email, password, displayName);
        if (error) {
          setError(error.message);
        } else if (hasSession) {
          onSuccess();
        } else {
          setMessage('Account created! Please check your email to verify your account, then sign in.');
        }
      } else if (mode === 'reset') {
        if (resetStep === 'email') {
          setLoading(false);
          await handleSendOtp();
          return;
        }

        if (resetStep === 'otp') {
          if (!/^\d{6}$/.test(otp.trim())) {
            setError('Please enter the 6-digit OTP sent to your email.');
            setLoading(false);
            return;
          }
          const res = await verifyResetOtp({
            email,
            otp,
            otpToken,
            provider: otpProvider,
          });
          if (res.error) {
            setError(res.error.message);
          } else {
            setVerifiedToken(res.verifiedToken);
            setResetStep('newPassword');
            setPassword('');
            setConfirmPassword('');
            setMessage('OTP verified! Enter your new password below.');
          }
        } else if (resetStep === 'newPassword') {
          if (password !== confirmPassword) {
            setError('Passwords do not match');
            setLoading(false);
            return;
          }
          if (password.length < 6) {
            setError('Password must be at least 6 characters');
            setLoading(false);
            return;
          }
          const { error } = await completePasswordReset({
            email,
            newPassword: password,
            verifiedToken,
            provider: otpProvider,
          });
          if (error) {
            setError(error.message);
          } else {
            resetFormState('login');
            setMessage('Password reset successfully! Please sign in with your new password.');
          }
        }
      }
    } catch {
      setError('An unexpected error occurred');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-orange-50 to-orange-100 flex flex-col items-center justify-center px-4 py-12">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-400/15 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-amber-300/20 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '1s' }}
        />
      </div>

      {/* Logo */}
      <div className="relative mb-8 text-center">
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center text-lg font-black shadow-md">
            K
          </div>
          <span className="text-gray-900 font-black text-3xl tracking-tight">Karavali Sanchari</span>
        </div>
        <div className="text-orange-600 text-sm font-medium">
          {isAdminPortal ? 'Admin Portal · Restricted Access' : 'Coastal Karnataka Travel'}
        </div>
      </div>

      {/* Auth Card */}
      <GlassCard hover={false} className="relative w-full max-w-md p-8">
        {mode !== 'reset' && (
          <div className="grid grid-cols-2 gap-1 bg-orange-50 border border-orange-200 rounded-xl p-1 mb-6">
            <button
              type="button"
              onClick={() => resetFormState('login')}
              className={`py-2 rounded-lg text-sm font-semibold transition ${
                mode === 'login'
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-orange-600'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => resetFormState('signup')}
              className={`py-2 rounded-lg text-sm font-semibold transition ${
                mode === 'signup'
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-orange-600'
              }`}
            >
              Sign Up
            </button>
          </div>
        )}

        <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center">
          {mode === 'login' && 'Welcome Back'}
          {mode === 'signup' && 'Create Account'}
          {mode === 'reset' && 'Reset Password'}
        </h2>

        {mode === 'reset' && (
          <p className="text-xs text-gray-500 text-center mb-6">
            {resetStep === 'email' && 'Step 1 of 3: Enter your email to receive a 6-digit OTP'}
            {resetStep === 'otp' && 'Step 2 of 3: Enter the 6-digit OTP sent to your email'}
            {resetStep === 'newPassword' && 'Step 3 of 3: Set your new password'}
          </p>
        )}

        {mode !== 'reset' && <div className="mb-4" />}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">
            {error}
          </div>
        )}

        {/* Success Message */}
        {message && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl mb-4 text-sm">
            {message}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-gray-600 text-xs mb-1.5 font-medium">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-orange-50/60 border border-orange-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 outline-none text-sm focus:border-orange-500 transition"
                placeholder="Your name"
              />
            </div>
          )}

          {(mode !== 'reset' || resetStep === 'email') && (
            <div>
              <label className="block text-gray-600 text-xs mb-1.5 font-medium">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-orange-50/60 border border-orange-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 outline-none text-sm focus:border-orange-500 transition"
                placeholder="you@example.com"
                required
              />
            </div>
          )}

          {mode === 'reset' && resetStep === 'otp' && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-gray-600 text-xs font-medium">6-Digit OTP</label>
                <button
                  type="button"
                  onClick={() => {
                    setResetStep('email');
                    setError(null);
                    setMessage(null);
                  }}
                  className="text-xs text-orange-600 hover:underline"
                >
                  Change email
                </button>
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full bg-orange-50/60 border border-orange-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 outline-none text-center tracking-[0.4em] font-bold text-lg focus:border-orange-500 transition"
                placeholder="••••••"
                required
              />
              <div className="mt-2 text-right">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSendOtp}
                  className="text-xs text-orange-600 hover:text-orange-700 font-medium disabled:opacity-50"
                >
                  Resend OTP
                </button>
              </div>
            </div>
          )}

          {(mode !== 'reset' || resetStep === 'newPassword') && (
            <div>
              <label className="block text-gray-600 text-xs mb-1.5 font-medium">
                {mode === 'reset' ? 'New Password' : 'Password'}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-orange-50/60 border border-orange-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 outline-none text-sm focus:border-orange-500 transition"
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>
          )}

          {(mode === 'signup' || (mode === 'reset' && resetStep === 'newPassword')) && (
            <div>
              <label className="block text-gray-600 text-xs mb-1.5 font-medium">
                {mode === 'reset' ? 'Confirm New Password' : 'Confirm Password'}
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-orange-50/60 border border-orange-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 outline-none text-sm focus:border-orange-500 transition"
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold px-6 py-3 rounded-xl transition-all duration-200 text-sm shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {mode === 'login' && 'Signing in...'}
                {mode === 'signup' && 'Creating account...'}
                {mode === 'reset' && resetStep === 'email' && 'Sending OTP...'}
                {mode === 'reset' && resetStep === 'otp' && 'Verifying OTP...'}
                {mode === 'reset' && resetStep === 'newPassword' && 'Updating Password...'}
              </span>
            ) : (
              <>
                {mode === 'login' && 'Sign In'}
                {mode === 'signup' && 'Create Account'}
                {mode === 'reset' && resetStep === 'email' && 'Send OTP'}
                {mode === 'reset' && resetStep === 'otp' && 'Verify OTP'}
                {mode === 'reset' && resetStep === 'newPassword' && 'Reset Password'}
              </>
            )}
          </button>
        </form>

        {/* Mode Switch Links */}
        <div className="mt-6 text-center space-y-2">
          {mode === 'login' && (
            <>
              <button
                type="button"
                onClick={() => resetFormState('reset')}
                className="text-gray-600 text-sm hover:text-orange-600 transition"
              >
                Forgot password?
              </button>
              <div className="text-gray-500 text-sm">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => resetFormState('signup')}
                  className="text-orange-600 hover:text-orange-700 font-medium"
                >
                  Sign up
                </button>
              </div>
            </>
          )}

          {mode === 'signup' && (
            <div className="text-gray-500 text-sm">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => resetFormState('login')}
                className="text-orange-600 hover:text-orange-700 font-medium"
              >
                Sign in
              </button>
            </div>
          )}

          {mode === 'reset' && (
            <button
              type="button"
              onClick={handleBackToSignIn}
              className="text-gray-600 text-sm hover:text-orange-600 transition"
            >
              Back to sign in
            </button>
          )}
        </div>

        {/* Social Login Options */}
        {mode === 'login' && (
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-orange-200"></div>
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-white px-2 text-gray-500">Or continue with</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleOAuthLogin('google')}
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-orange-50/70 border border-orange-200 rounded-xl text-gray-700 text-sm hover:bg-orange-100/70 transition disabled:opacity-50"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.57-3.57C17.46 1.39 14.97 0 12 0 7.7 0 3.99 2.53 2.18 6.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Google
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleOAuthLogin('github')}
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-orange-50/70 border border-orange-200 rounded-xl text-gray-700 text-sm hover:bg-orange-100/70 transition disabled:opacity-50"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
                GitHub
              </button>
            </div>
          </div>
        )}
      </GlassCard>

      {/* Footer */}
      <p className="relative text-gray-500 text-xs mt-8 text-center max-w-md">
        By signing in, you agree to our Terms of Service and Privacy Policy.
        <br />
        Travel safe, explore wisely.
      </p>
    </div>
  );
}
