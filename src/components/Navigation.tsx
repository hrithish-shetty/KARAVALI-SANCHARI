import { useState } from 'react';
import type { User } from '@supabase/supabase-js';

interface NavigationProps {
  activePage: string;
  onNavigate: (page: string) => void;
  user: User | null;
  isAdmin?: boolean;
  onAuthClick: () => void;
  onSignOut: () => void;
}

const BASE_NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: '🏠' },
  { id: 'explore', label: 'Explore', icon: '🧭' },
  { id: 'food', label: 'Food & Life', icon: '🍽️' },
  { id: 'transport', label: 'Transport', icon: '🛺' },
  { id: 'dashboard', label: 'Dashboard', icon: '🌦️' },
  { id: 'ai', label: 'Namma AI', icon: '🤖' },
  { id: 'social', label: 'Social', icon: '👥' },
  { id: 'student', label: 'Student', icon: '🎓' },
  { id: 'safety', label: 'Safety', icon: '🛡️' },
  { id: 'smart', label: 'Smart', icon: '🧠' },
  { id: 'events', label: 'Events', icon: '🎉' },
  { id: 'map', label: 'Map', icon: '🗺️' },
  { id: 'profile', label: 'Profile', icon: '❤️' },
];

const BOTTOM_NAV = ['home', 'explore', 'ai', 'map', 'safety'];

export function Navigation({ activePage, onNavigate, user, isAdmin = false, onAuthClick, onSignOut }: NavigationProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const NAV_ITEMS = isAdmin
    ? [...BASE_NAV_ITEMS, { id: 'admin', label: 'Admin', icon: '⚙️' }]
    : BASE_NAV_ITEMS;

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-orange-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <button onClick={() => onNavigate('home')} className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center text-xs font-black shadow-sm">
              K
            </div>
            <span className="text-gray-900 font-black text-lg tracking-tight">Karavali</span>
            <span className="text-orange-600 text-xs font-medium hidden sm:block">Sanchari</span>
          </button>

          <nav className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.slice(0, 6).map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activePage === item.id
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'text-gray-600 hover:text-orange-600 hover:bg-orange-50'
                }`}
              >
                {item.icon} {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-1 bg-orange-50 border border-orange-200 rounded-full px-3 py-1 text-xs text-orange-700 font-medium">
              <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse" />
              Live
            </div>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="w-8 h-8 rounded-lg bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600 hover:bg-orange-100 transition lg:hidden"
            >
              {menuOpen ? '✕' : '☰'}
            </button>

            {/* Auth Button */}
            {user ? (
              <div className="flex items-center gap-2">
                <div
                  className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center text-xs font-bold cursor-pointer shadow-sm"
                  onClick={onAuthClick}
                  title={user.email || 'User'}
                >
                  {user.user_metadata?.display_name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
                </div>
              </div>
            ) : (
              <button
                onClick={onAuthClick}
                className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition shadow-sm hidden md:block"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 bg-white/95 backdrop-blur-xl pt-14 lg:hidden">
          <div className="p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-56px)]">
            {/* User Info in Mobile Menu */}
            {user ? (
              <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center text-lg font-bold">
                    {user.user_metadata?.display_name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div className="flex-1">
                    <div className="text-gray-900 font-semibold text-sm">
                      {user.user_metadata?.display_name || 'User'}
                    </div>
                    <div className="text-gray-600 text-xs">{user.email}</div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    onSignOut();
                    setMenuOpen(false);
                  }}
                  className="w-full mt-3 bg-red-50 border border-red-200 text-red-600 text-xs py-2 rounded-lg hover:bg-red-100 transition"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  onAuthClick();
                  setMenuOpen(false);
                }}
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold py-3 rounded-xl text-sm mb-4 shadow-sm"
              >
                Sign In / Create Account
              </button>
            )}

            {/* Page Grid */}
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    setMenuOpen(false);
                  }}
                  className={`p-4 rounded-xl text-left text-sm font-medium border transition ${
                    activePage === item.id
                      ? 'bg-orange-500 border-orange-500 text-white shadow-sm'
                      : 'bg-orange-50/70 border-orange-200 text-gray-700 hover:bg-orange-100/70'
                  }`}
                >
                  {item.icon} {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Sub Navigation */}
      <div className="bg-orange-50/80 backdrop-blur-md border-b border-orange-200/70 overflow-x-auto sticky top-14 z-40 hidden md:block">
        <div className="flex items-center px-4 h-10 gap-1 min-w-max">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`px-3 py-1 rounded-md text-xs whitespace-nowrap transition ${
                activePage === item.id
                  ? 'bg-orange-600 text-white font-semibold shadow-sm'
                  : 'text-gray-600 hover:text-orange-600 hover:bg-orange-100/60'
              }`}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Navigation (Mobile) */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-orange-200 z-50 lg:hidden">
        <div className="flex justify-around py-2 px-2">
          {BOTTOM_NAV.map((id) => {
            const item = NAV_ITEMS.find((n) => n.id === id);
            if (!item) return null;
            return (
              <button
                key={id}
                onClick={() => onNavigate(id)}
                className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition ${
                  activePage === id ? 'text-orange-600 font-semibold' : 'text-gray-500 hover:text-orange-500'
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="text-[9px] capitalize">{id === 'ai' ? 'AI' : item.label}</span>
              </button>
            );
          })}

          {/* Auth Button in Bottom Nav */}
          <button
            onClick={() => {
              if (user) {
                onAuthClick();
              } else {
                onAuthClick();
              }
            }}
            className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition ${
              user ? 'text-orange-600' : 'text-gray-500 hover:text-orange-500'
            }`}
          >
            <span className="text-xl">{user ? '👤' : '🔐'}</span>
            <span className="text-[9px]">{user ? 'Account' : 'Login'}</span>
          </button>
        </div>
      </div>
    </>
  );
}
