import React from 'react';
import { useTripContext, ActiveTab } from '../../context/TripContext';
import { useAuth } from '../../context/AuthContext';
import {
  Home,
  Compass,
  Map,
  PlusCircle,
  Calendar,
  Wallet,
  Share2,
  User,
  ShieldCheck,
  Plane,
  ChevronRight,
  LogOut,
  Globe,
  Heart,
  Clock,
  Sparkles,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, wishlist } = useTripContext();
  const { user, isAdmin, logout } = useAuth();

  const navItems: Array<{
    id: ActiveTab;
    label: string;
    icon: React.ReactNode;
    badge?: string;
  }> = [
    { id: 'landing', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { id: 'explore', label: 'Explore Cities', icon: <Compass className="w-5 h-5" /> },
    { id: 'map', label: 'Interactive Map', icon: <Globe className="w-5 h-5 text-sky-400" /> },
    { id: 'my-trips', label: 'My Journeys', icon: <Map className="w-5 h-5" /> },
    { id: 'create-trip', label: 'Plan New Trip', icon: <PlusCircle className="w-5 h-5 text-brand-400" /> },
    { id: 'today', label: 'Today Companion', icon: <Clock className="w-5 h-5 text-amber-400" /> },
    { id: 'wishlist', label: 'My Wishlist', icon: <Heart className="w-5 h-5 text-rose-400" />, badge: wishlist.length > 0 ? `${wishlist.length}` : undefined },
    { id: 'calendar', label: 'Calendar', icon: <Calendar className="w-5 h-5" /> },
    { id: 'budget', label: 'Budget & Expenses', icon: <Wallet className="w-5 h-5" /> },
    { id: 'shared', label: 'Shared Trips', icon: <Share2 className="w-5 h-5" /> },
    { id: 'profile', label: 'Profile & Settings', icon: <User className="w-5 h-5" /> },
  ];

  if (isAdmin) {
    navItems.push({
      id: 'admin',
      label: 'Admin Analytics',
      icon: <ShieldCheck className="w-5 h-5 text-amber-400" />,
      badge: 'Admin',
    });
  }

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-slate-900/90 border-r border-slate-800/80 h-screen sticky top-0 z-30 backdrop-blur-xl">
      {/* Brand Header */}
      <div
        onClick={() => setActiveTab('landing')}
        className="p-6 flex items-center gap-3 border-b border-slate-800/60 cursor-pointer"
      >
        <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-brand-600 via-sky-500 to-amber-400 text-white shadow-lg shadow-brand-500/20">
          <Plane className="w-6 h-6 transform -rotate-12" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-sky-200">
            GlobeTrotter
          </h1>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Your Journey, Beautifully Planned
          </p>
        </div>
      </div>

      {/* Main Nav Items */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5 no-scrollbar">
        <div className="px-3 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          Main Navigation
        </div>
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl font-semibold text-sm transition-all duration-200 group ${
                isActive
                  ? 'bg-gradient-to-r from-brand-600 to-brand-700 text-white shadow-lg shadow-brand-900/40 border border-brand-500/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={`transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-brand-400'}`}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </div>
              {item.badge ? (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30">
                  {item.badge}
                </span>
              ) : (
                isActive && <ChevronRight className="w-4 h-4 text-white/70" />
              )}
            </button>
          );
        })}
      </div>

      {/* User Profile Card Footer */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/40">
        {user ? (
          <div className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-800/50 border border-slate-700/50">
            <div onClick={() => setActiveTab('profile')} className="flex items-center gap-3 cursor-pointer overflow-hidden">
              <img src={user.profileImage} alt={user.name} className="w-9 h-9 rounded-full object-cover border-2 border-brand-500/60" />
              <div className="truncate">
                <p className="text-xs font-bold text-slate-100 truncate">{user.name}</p>
                <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
              </div>
            </div>
            <button onClick={logout} title="Log Out" className="text-slate-400 hover:text-rose-400 p-1.5 rounded-lg transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : null}
      </div>
    </aside>
  );
};
