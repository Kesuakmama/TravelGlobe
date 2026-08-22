import React, { useState } from 'react';
import { useTripContext } from '../../context/TripContext';
import { useAuth } from '../../context/AuthContext';
import {
  Search,
  Bell,
  Plus,
  User as UserIcon,
  Globe,
  Check,
  LogOut,
  X,
  Compass,
  Heart,
  Sun,
  Moon,
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    setActiveTab,
    searchQuery,
    setSearchQuery,
    setIsGlobalSearchOpen,
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    setIsAuthModalOpen,
    wishlist,
    themeMode,
    toggleTheme,
  } = useTripContext();

  const { user, logout, switchUser } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <header className="sticky top-0 z-20 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800/80 px-4 lg:px-8 py-3 flex items-center justify-between gap-4">
      {/* Global Search Trigger Bar */}
      <div
        onClick={() => setIsGlobalSearchOpen(true)}
        className="flex-1 max-w-md relative cursor-pointer group"
      >
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 group-hover:text-brand-400 transition-colors" />
        <input
          type="text"
          readOnly
          placeholder="Search destinations, activities, trips... (Ctrl + K)"
          value={searchQuery}
          className="w-full pl-10 pr-10 py-2 rounded-2xl bg-slate-800/80 border border-slate-700/60 text-slate-100 text-sm cursor-pointer group-hover:border-brand-500/50 transition-all placeholder:text-slate-500"
        />
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-2xl bg-slate-800/70 border border-slate-700/60 text-slate-300 hover:text-amber-400 hover:bg-slate-700/60 transition-all"
          title={`Switch to ${themeMode === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {themeMode === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
        </button>

        {/* Wishlist Shortcut Button */}
        <button
          onClick={() => setActiveTab('wishlist')}
          className="p-2.5 rounded-2xl bg-slate-800/70 border border-slate-700/60 text-slate-300 hover:text-rose-400 hover:bg-slate-700/60 transition-all relative"
          title="My Wishlist"
        >
          <Heart className="w-4 h-4" />
          {wishlist.length > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
              {wishlist.length}
            </span>
          )}
        </button>

        {/* Quick Create Trip Button */}
        <button
          onClick={() => setActiveTab('create-trip')}
          className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-brand-600 to-sky-500 hover:from-brand-500 hover:to-sky-400 text-white font-semibold text-xs shadow-md shadow-brand-900/30 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Plan New Trip</span>
        </button>

        {/* Notifications Center */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowUserMenu(false);
            }}
            className="p-2.5 rounded-2xl bg-slate-800/70 border border-slate-700/60 text-slate-300 hover:text-white hover:bg-slate-700/60 transition-all relative"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                {unreadNotificationCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl p-4 z-50 animate-slide-up space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <h3 className="text-sm font-bold text-slate-100">Notifications Center</h3>
                <span className="text-[11px] font-medium text-brand-400">
                  {unreadNotificationCount} unread
                </span>
              </div>
              <div className="space-y-2 max-h-72 overflow-y-auto no-scrollbar">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => markNotificationRead(n.id)}
                    className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                      n.read ? 'bg-slate-800/30 border-slate-800 text-slate-400' : 'bg-brand-950/40 border-brand-500/30 text-slate-200 font-medium'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <span className="font-bold text-slate-100">{n.title}</span>
                      <span className="text-[10px] text-slate-500">{n.timestamp}</span>
                    </div>
                    <p className="mt-1 text-slate-300 leading-relaxed">{n.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        {user ? (
          <div className="relative">
            <button
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-800/70 border border-slate-700/60 hover:bg-slate-700/60 transition-all"
            >
              <img src={user.profileImage} alt={user.name} className="w-7 h-7 rounded-full object-cover border border-brand-400" />
              <span className="hidden md:inline text-xs font-bold text-slate-200 max-w-[100px] truncate">
                {user.name.split(' ')[0]}
              </span>
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-3 w-60 rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl p-3 z-50 animate-slide-up space-y-2">
                <div className="p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/40">
                  <p className="text-xs font-bold text-slate-100">{user.name}</p>
                  <p className="text-[10px] text-slate-400">{user.email}</p>
                </div>
                <div className="space-y-1 pt-1 border-t border-slate-800 text-xs font-medium">
                  <button onClick={() => { setActiveTab('profile'); setShowUserMenu(false); }} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-slate-300 hover:bg-slate-800">
                    <UserIcon className="w-4 h-4 text-brand-400" /> My Passport & Profile
                  </button>
                  <button onClick={() => { setActiveTab('wishlist'); setShowUserMenu(false); }} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-slate-300 hover:bg-slate-800">
                    <Heart className="w-4 h-4 text-rose-400" /> My Wishlist ({wishlist.length})
                  </button>

                  <div className="pt-2 border-t border-slate-800">
                    <button onClick={() => { logout(); setShowUserMenu(false); }} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-rose-400 hover:bg-rose-500/10">
                      <LogOut className="w-4 h-4" /> Log Out
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <button onClick={() => setIsAuthModalOpen(true)} className="px-4 py-2 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs">
            Log In
          </button>
        )}
      </div>
    </header>
  );
};
