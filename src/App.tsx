import { useState } from 'react';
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

function AppContent() {
  const { user, isAdmin, loading, isResettingPassword, signOut } = useAuth();
  const [activePage, setActivePage] = useState('home');
  const [showAuth, setShowAuth] = useState(false);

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

  if (!user || isResettingPassword) {
    return <AuthPage onSuccess={() => setShowAuth(false)} />;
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
        return <ProfilePage onNavigate={setActivePage} />;
      case 'admin':
        return <AdminPage />;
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
                {isAdmin && (
                  <button
                    onClick={() => {
                      setActivePage('admin');
                      setShowAuth(false);
                    }}
                    className="w-full bg-gray-900 hover:bg-gray-800 text-white px-4 py-2 rounded-xl text-sm font-medium transition"
                  >
                    Open Admin Studio
                  </button>
                )}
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
        isAdmin={isAdmin}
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
