import { useState, useEffect, useCallback, createContext, useContext, ReactNode } from 'react';
import { ADMIN_EMAIL, supabase, isSupabaseConfigured, type UserProfile } from '../lib/supabase';
import type { User, Session } from '@supabase/supabase-js';

export type OtpProvider = 'email-api' | 'supabase' | 'local-demo';

interface ProfileUpdatePayload {
  display_name?: string;
  avatar?: string;
  preferred_city?: string | null;
  travel_interests?: string[];
  role?: 'user' | 'admin';
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  loading: boolean;
  isResettingPassword: boolean;
  setResettingPassword: (val: boolean) => void;
  signUp: (email: string, password: string, displayName?: string) => Promise<{ error: Error | null; hasSession?: boolean }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signInWithOAuth: (provider: 'google' | 'github') => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: ProfileUpdatePayload) => Promise<{ error: Error | null }>;
  refreshProfile: () => Promise<void>;
  sendResetOtp: (email: string) => Promise<{
    error: Error | null;
    otpToken?: string;
    provider?: OtpProvider;
    demoOtp?: string;
  }>;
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
const LOCAL_PROFILES_KEY = 'karavali_local_profiles';

function isAllowedAdminEmail(email?: string | null): boolean {
  return (email || '').trim().toLowerCase() === ADMIN_EMAIL;
}

function getLocalProfile(user: User): UserProfile {
  const allowedAdmin = isAllowedAdminEmail(user.email);
  try {
    const stored = JSON.parse(localStorage.getItem(LOCAL_PROFILES_KEY) || '{}') as Record<string, UserProfile>;
    if (stored[user.id]) {
      return {
        ...stored[user.id],
        role: allowedAdmin ? 'admin' : 'user',
      };
    }
  } catch {
    // ignore
  }
  return {
    id: user.id,
    email: user.email ?? null,
    display_name: (user.user_metadata?.display_name as string | undefined) || user.email?.split('@')[0] || 'Traveler',
    avatar: '👤',
    is_student: false,
    student_verified: false,
    role: allowedAdmin ? 'admin' : 'user',
    preferred_city: 'Mangalore',
    travel_interests: ['Beaches', 'Culture'],
    created_at: user.created_at || new Date().toISOString(),
  };
}

function saveLocalProfile(profile: UserProfile) {
  try {
    const stored = JSON.parse(localStorage.getItem(LOCAL_PROFILES_KEY) || '{}') as Record<string, UserProfile>;
    stored[profile.id] = profile;
    localStorage.setItem(LOCAL_PROFILES_KEY, JSON.stringify(stored));
  } catch {
    // ignore
  }
}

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
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isResettingPassword, setResettingPassword] = useState(false);

  const loadProfile = useCallback(async (activeUser: User | null) => {
    if (!activeUser) {
      setProfile(null);
      return;
    }
    if (!isSupabaseConfigured) {
      setProfile(getLocalProfile(activeUser));
      return;
    }
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', activeUser.id)
        .maybeSingle();

      if (!error && data) {
        setProfile({
          ...data,
          role: data.role === 'admin' ? 'admin' : 'user',
          travel_interests: Array.isArray(data.travel_interests) ? data.travel_interests : [],
        });
      } else {
        setProfile(getLocalProfile(activeUser));
      }
    } catch {
      setProfile(getLocalProfile(activeUser));
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      try {
        const saved = localStorage.getItem(LOCAL_SESSION_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as { email: string; displayName: string };
          const localUser = buildLocalUser(parsed.email, parsed.displayName);
          setUser(localUser);
          setProfile(getLocalProfile(localUser));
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
        const nextUser = session?.user ?? null;
        setUser(nextUser);
        loadProfile(nextUser);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      loadProfile(nextUser);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [loadProfile]);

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
      const localUser = buildLocalUser(cleanEmail, name);
      setUser(localUser);
      setProfile(getLocalProfile(localUser));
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
      const localUser = buildLocalUser(match.email, match.displayName);
      setUser(localUser);
      setProfile(getLocalProfile(localUser));
      return { error: null };
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    return { error };
  };

  const signInWithOAuth = async (provider: 'google' | 'github') => {
    if (!isSupabaseConfigured) {
      return {
        error: new Error(
          `${provider === 'google' ? 'Google' : 'GitHub'} login requires Supabase credentials (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY).`
        ),
      };
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: window.location.origin,
      },
    });
    return { error };
  };

  const signOut = async () => {
    if (!isSupabaseConfigured) {
      localStorage.removeItem(LOCAL_SESSION_KEY);
      setUser(null);
      setSession(null);
      setProfile(null);
      return;
    }
    await supabase.auth.signOut();
    setProfile(null);
  };

  const updateProfile = async (updates: ProfileUpdatePayload) => {
    if (!user) {
      return { error: new Error('You must be signed in to update your profile.') };
    }

    if (!isSupabaseConfigured) {
      const current = profile || getLocalProfile(user);
      const next: UserProfile = {
        ...current,
        ...updates,
        role: isAllowedAdminEmail(user.email) ? 'admin' : 'user',
        updated_at: new Date().toISOString(),
      };
      saveLocalProfile(next);
      setProfile(next);
      return { error: null };
    }

    const safeUpdates = { ...updates };
    delete safeUpdates.role;
    const { data, error } = await supabase
      .from('user_profiles')
      .update({
        ...safeUpdates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)
      .select()
      .single();

    if (error) {
      return { error: new Error(error.message) };
    }

    if (data) {
      setProfile({
        ...data,
        role: data.role === 'admin' ? 'admin' : 'user',
        travel_interests: Array.isArray(data.travel_interests) ? data.travel_interests : [],
      });
    }
    return { error: null };
  };

  const refreshProfile = async () => {
    await loadProfile(user);
  };

  const LOCAL_RESET_KEY = 'karavali_local_reset_otp';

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

      if (res.status !== 503 && res.status !== 404) {
        return { error: new Error(data.error || 'Failed to send OTP email.') };
      }
    } catch {
      // Fall through to Supabase OTP or local demo reset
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

    // Local/demo mode fallback when neither Supabase nor Resend/Brevo is configured
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    sessionStorage.setItem(
      LOCAL_RESET_KEY,
      JSON.stringify({
        email: cleanEmail,
        otp,
        exp: Date.now() + 10 * 60 * 1000,
      })
    );
    return { error: null, provider: 'local-demo' as const, demoOtp: otp };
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

    if (provider === 'local-demo') {
      if (isSupabaseConfigured) {
        return { error: new Error('Demo OTP is disabled when Supabase is configured.') };
      }
      try {
        const stored = JSON.parse(sessionStorage.getItem(LOCAL_RESET_KEY) || 'null') as {
          email: string;
          otp: string;
          exp: number;
        } | null;
        if (!stored || stored.email !== cleanEmail || Date.now() > stored.exp) {
          return { error: new Error('OTP is invalid or has expired. Please request a new one.') };
        }
        if (stored.otp !== cleanOtp) {
          return { error: new Error('Incorrect OTP. Please try again.') };
        }
        const verifiedToken = `local-verified-${Date.now()}`;
        sessionStorage.setItem(
          LOCAL_RESET_KEY,
          JSON.stringify({ ...stored, verifiedToken })
        );
        return { error: null, verifiedToken };
      } catch {
        return { error: new Error('Could not verify OTP.') };
      }
    }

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

    if (provider === 'local-demo') {
      if (isSupabaseConfigured) {
        return { error: new Error('Demo reset is disabled when Supabase is configured.') };
      }
      try {
        const stored = JSON.parse(sessionStorage.getItem(LOCAL_RESET_KEY) || 'null') as {
          email: string;
          verifiedToken?: string;
          exp: number;
        } | null;
        if (
          !stored ||
          stored.email !== cleanEmail ||
          !verifiedToken ||
          stored.verifiedToken !== verifiedToken ||
          Date.now() > stored.exp
        ) {
          return { error: new Error('Reset session expired. Please request a new OTP.') };
        }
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
        sessionStorage.removeItem(LOCAL_RESET_KEY);
        return { error: null };
      } catch {
        return { error: new Error('Failed to update local password.') };
      }
    }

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

  const isAdmin = Boolean(
    user &&
      isAllowedAdminEmail(user.email) &&
      (profile?.role === 'admin' || !isSupabaseConfigured)
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        isAdmin,
        loading,
        isResettingPassword,
        setResettingPassword,
        signUp,
        signIn,
        signInWithOAuth,
        signOut,
        updateProfile,
        refreshProfile,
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
