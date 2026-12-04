import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { User, Session } from '@supabase/supabase-js';

export type OtpProvider = 'email-api' | 'supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isResettingPassword: boolean;
  setResettingPassword: (val: boolean) => void;
  signUp: (email: string, password: string, displayName?: string) => Promise<{ error: Error | null; hasSession?: boolean }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  sendResetOtp: (email: string) => Promise<{ error: Error | null; otpToken?: string; provider?: OtpProvider }>;
  verifyResetOtp: (params: {
    email: string;
    otp: string;
    otpToken?: string;
    provider: OtpProvider;
  }) => Promise<{ error: Error | null; verifiedToken?: string }>;
  completePasswordReset: (params: {
    email: string;
    newPassword: string;
    verifiedToken?: string;
    provider: OtpProvider;
  }) => Promise<{ error: Error | null }>;
}

interface LocalAccount {
  email: string;
  password: string;
  displayName: string;
}

const LOCAL_USERS_KEY = 'karavali_local_users';
const LOCAL_SESSION_KEY = 'karavali_local_session';

function buildLocalUser(email: string, displayName: string): User {
  return {
    id: `local-${btoa(email).replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)}`,
    app_metadata: {},
    user_metadata: { display_name: displayName },
    aud: 'authenticated',
    created_at: new Date().toISOString(),
    email,
  } as User;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isResettingPassword, setResettingPassword] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      try {
        const saved = localStorage.getItem(LOCAL_SESSION_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as { email: string; displayName: string };
          setUser(buildLocalUser(parsed.email, parsed.displayName));
        }
      } catch {
        // Ignore invalid local session
      }
      setLoading(false);
      return;
    }

    // Get initial session
    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signUp = async (email: string, password: string, displayName?: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const name = (displayName || cleanEmail.split('@')[0]).trim();

    if (!isSupabaseConfigured) {
      const accounts: LocalAccount[] = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
      if (accounts.some((a) => a.email === cleanEmail)) {
        return { error: new Error('An account with this email already exists.') };
      }
      accounts.push({ email: cleanEmail, password, displayName: name });
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(accounts));
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify({ email: cleanEmail, displayName: name }));
      setUser(buildLocalUser(cleanEmail, name));
      return { error: null, hasSession: true };
    }

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          display_name: name,
        },
      },
    });

    if (!error && data.user) {
      await supabase.from('user_profiles').insert([
        {
          id: data.user.id,
          email: data.user.email,
          display_name: name,
        },
      ]);
    }

    return { error, hasSession: Boolean(data.session) };
  };

  const signIn = async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();

    if (!isSupabaseConfigured) {
      const accounts: LocalAccount[] = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
      const match = accounts.find((a) => a.email === cleanEmail && a.password === password);
      if (!match) {
        return { error: new Error('Invalid email or password. Please sign up first if you are new.') };
      }
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify({ email: match.email, displayName: match.displayName }));
      setUser(buildLocalUser(match.email, match.displayName));
      return { error: null };
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    return { error };
  };

  const signOut = async () => {
    if (!isSupabaseConfigured) {
      localStorage.removeItem(LOCAL_SESSION_KEY);
      setUser(null);
      setSession(null);
      return;
    }
    await supabase.auth.signOut();
  };

  const sendResetOtp = async (email: string) => {
    const cleanEmail = email.trim().toLowerCase();

    try {
      const res = await fetch('/api/reset-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send', email: cleanEmail }),
      });

      const data = (await res.json()) as { otpToken?: string; error?: string };
      if (res.ok && data.otpToken) {
        return { error: null, otpToken: data.otpToken, provider: 'email-api' as const };
      }

      if (res.status !== 503) {
        return { error: new Error(data.error || 'Failed to send OTP email.') };
      }
    } catch {
      if (!isSupabaseConfigured) {
        return { error: new Error('Unable to reach OTP email service.') };
      }
    }

    if (isSupabaseConfigured) {
      const { error } = await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: { shouldCreateUser: false },
      });
      if (error) {
        return { error };
      }
      return { error: null, provider: 'supabase' as const };
    }

    return {
      error: new Error(
        'Email OTP service is not configured. Add RESEND_API_KEY (or BREVO_API_KEY) in Vercel Environment Variables to send OTP emails.'
      ),
    };
  };

  const verifyResetOtp = async ({
    email,
    otp,
    otpToken,
    provider,
  }: {
    email: string;
    otp: string;
    otpToken?: string;
    provider: OtpProvider;
  }) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanOtp = otp.trim();

    if (provider === 'supabase') {
      setResettingPassword(true);
      const { error } = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token: cleanOtp,
        type: 'email',
      });
      if (error) {
        setResettingPassword(false);
      }
      return { error };
    }

    const res = await fetch('/api/reset-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'verify', email: cleanEmail, otp: cleanOtp, otpToken }),
    });

    const data = (await res.json()) as { verifiedToken?: string; error?: string };
    if (!res.ok || !data.verifiedToken) {
      return { error: new Error(data.error || 'Invalid or expired OTP.') };
    }

    return { error: null, verifiedToken: data.verifiedToken };
  };

  const completePasswordReset = async ({
    email,
    newPassword,
    verifiedToken,
    provider,
  }: {
    email: string;
    newPassword: string;
    verifiedToken?: string;
    provider: OtpProvider;
  }) => {
    const cleanEmail = email.trim().toLowerCase();

    if (provider === 'supabase') {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        return { error };
      }
      await supabase.auth.signOut();
      setResettingPassword(false);
      return { error: null };
    }

    const res = await fetch('/api/reset-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'reset',
        email: cleanEmail,
        newPassword,
        verifiedToken,
      }),
    });

    const data = (await res.json()) as { updatedCloud?: boolean; error?: string };
    if (!res.ok) {
      return { error: new Error(data.error || 'Failed to reset password.') };
    }

    if (!isSupabaseConfigured || !data.updatedCloud) {
      const accounts: LocalAccount[] = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
      const idx = accounts.findIndex((a) => a.email === cleanEmail);
      if (idx === -1) {
        accounts.push({
          email: cleanEmail,
          password: newPassword,
          displayName: cleanEmail.split('@')[0],
        });
      } else {
        accounts[idx] = { ...accounts[idx], password: newPassword };
      }
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(accounts));
    }

    return { error: null };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isResettingPassword,
        setResettingPassword,
        signUp,
        signIn,
        signOut,
        sendResetOtp,
        verifyResetOtp,
        completePasswordReset,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
