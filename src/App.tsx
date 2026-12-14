import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { Navigation } from './components/Navigation';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { FoodPage } from './pages/FoodPage';
import { TransportPage } from './pages/TransportPage';
import { DashboardPage } from './pages/DashboardPage';
import { AIPage } from './pages/AIPage';
import { SocialPage } from './pages/SocialPage';
import { StudentPage } from './pages/StudentPage';
import { SafetyPage } from './pages/SafetyPage';
import { SmartPage } from './pages/SmartPage';
import { EventsPage } from './pages/EventsPage';
import { MapPage } from './pages/MapPage';
import { AuthPage } from './pages/AuthPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminPage } from './pages/AdminPage';
import { AdminLoginPage } from './pages/AdminLoginPage';

function isAdminPath(pathname: string) {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return normalized === '/admin';
}

function AppContent() {
  const { user, loading, isResettingPassword, signOut } = useAuth();
  const [activePage, setActivePage] = useState('home');
  const [showAuth, setShowAuth] = useState(false);
  const [adminRoute, setAdminRoute] = useState(() => isAdminPath(window.location.pathname));

  useEffect(() => {
    const onPopState = () => {
      setAdminRoute(isAdminPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-orange-50 to-orange-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-4 animate-spin rounded-full border-4 border-orange-200 border-t-orange-600" />
          <div className="text-gray-600 text-sm">Loading Karavali Sanchari...</div>
        </div>
      </div>
    );
  }

  if (adminRoute && !user) {
    return (
      <AdminLoginPage
        onBackToSite={() => {
          window.history.pushState({}, '', '/');
          setAdminRoute(false);
        }}
      />
    );
  }

  if (!user || isResettingPassword) {
    return <AuthPage onSuccess={() => setShowAuth(false)} />;
  }

  // Dedicated standalone Admin Portal at /admin (separate from the main traveler app)
  if (adminRoute) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50/40 to-orange-100/50 text-gray-900">
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-xl border-b border-orange-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-gray-900 text-white flex items-center justify-center text-xs font-black">
                K
              </div>
              <span className="font-black text-gray-900 text-base tracking-tight">Karavali Sanchari</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 border border-orange-200">
                Admin Portal
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden sm:inline text-xs text-gray-500">{user.email}</span>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  window.history.pushState({}, '', '/');
                  setAdminRoute(false);
                }}
                className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-orange-100 transition"
              >
                ← Main Site
              </a>
              <button
                type="button"
                onClick={() => signOut()}
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 transition"
              >
                Sign Out
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto py-6">
          <AdminPage />
        </main>
      </div>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <HomePage onNavigate={setActivePage} />;
      case 'explore':
        return <ExplorePage />;
      case 'food':
        return <FoodPage />;
      case 'transport':
        return <TransportPage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'ai':
        return <AIPage />;
      case 'social':
        return <SocialPage />;
      case 'student':
        return <StudentPage />;
      case 'safety':
        return <SafetyPage />;
      case 'smart':
        return <SmartPage />;
      case 'events':
        return <EventsPage />;
      case 'map':
        return <MapPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <HomePage onNavigate={setActivePage} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-orange-50/50 to-orange-100/70 text-gray-900">
      {/* Auth Modal Overlay */}
      {showAuth && user && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-orange-200 shadow-xl rounded-2xl p-6 max-w-sm w-full">
            <div className="text-center">
              <div className="text-4xl mb-4">👋</div>
              <h3 className="text-gray-900 font-bold text-lg mb-2">Already signed in</h3>
              <p className="text-gray-600 text-sm mb-4">
                You're logged in as {user.email}
              </p>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => {
                    setActivePage('profile');
                    setShowAuth(false);
                  }}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition"
                >
                  View Profile & Favorites
                </button>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowAuth(false)}
                    className="flex-1 bg-orange-50 hover:bg-orange-100 border border-orange-200 text-gray-800 px-4 py-2 rounded-xl text-sm transition"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      signOut();
                      setShowAuth(false);
                    }}
                    className="flex-1 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 px-4 py-2 rounded-xl text-sm transition"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <Navigation
        activePage={activePage}
        onNavigate={setActivePage}
        user={user}
        onAuthClick={() => setShowAuth(true)}
        onSignOut={signOut}
      />
      <main className="max-w-7xl mx-auto py-8 pb-24 lg:pb-8">
        {renderPage()}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
