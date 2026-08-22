import React, { useState } from 'react';
import { useTripContext, ActiveTab } from '../../context/TripContext';
import { useAuth } from '../../context/AuthContext';
import {
  Home,
  Compass,
  Map,
  Clock,
  User,
  Menu,
  X,
  Plane,
  Calendar,
  Wallet,
  Share2,
  Globe,
  Heart,
  ShieldCheck,
  PlusCircle,
} from 'lucide-react';

export const MobileNav: React.FC = () => {
  const { activeTab, setActiveTab, wishlist } = useTripContext();
  const { isAdmin } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const bottomTabs: Array<{ id: ActiveTab; label: string; icon: React.ReactNode }> = [
    { id: 'landing', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { id: 'explore', label: 'Explore', icon: <Compass className="w-5 h-5" /> },
    { id: 'my-trips', label: 'Journey', icon: <Map className="w-5 h-5" /> },
    { id: 'today', label: 'Today', icon: <Clock className="w-5 h-5 text-amber-400" /> },
    { id: 'profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
  ];

  const drawerItems: Array<{ id: ActiveTab; label: string; icon: React.ReactNode }> = [
    { id: 'landing', label: 'Home Landing', icon: <Home className="w-5 h-5" /> },
    { id: 'explore', label: 'Explore Cities', icon: <Compass className="w-5 h-5" /> },
    { id: 'map', label: 'Interactive World Map', icon: <Globe className="w-5 h-5 text-sky-400" /> },
    { id: 'my-trips', label: 'My Journeys', icon: <Map className="w-5 h-5" /> },
    { id: 'create-trip', label: 'Plan New Trip', icon: <PlusCircle className="w-5 h-5 text-brand-400" /> },
    { id: 'today', label: 'Today Companion', icon: <Clock className="w-5 h-5 text-amber-400" /> },
    { id: 'wishlist', label: 'My Wishlist', icon: <Heart className="w-5 h-5 text-rose-400" /> },
    { id: 'calendar', label: 'Calendar & Timeline', icon: <Calendar className="w-5 h-5" /> },
    { id: 'budget', label: 'Budget & Expenses', icon: <Wallet className="w-5 h-5" /> },
    { id: 'shared', label: 'Shared Trips', icon: <Share2 className="w-5 h-5" /> },
    { id: 'profile', label: 'Passport & Settings', icon: <User className="w-5 h-5" /> },
  ];

  if (isAdmin) {
    drawerItems.push({
      id: 'admin',
      label: 'Admin Analytics',
      icon: <ShieldCheck className="w-5 h-5 text-amber-400" />,
    });
  }

  return (
    <>
      {/* Mobile Top Header */}
      <div className="lg:hidden sticky top-0 z-30 bg-slate-900/90 backdrop-blur-xl border-b border-slate-800/80 px-4 py-3 flex items-center justify-between">
        <div onClick={() => setActiveTab('landing')} className="flex items-center gap-2.5 cursor-pointer">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-brand-600 to-sky-400 text-white shadow-md">
            <Plane className="w-5 h-5 transform -rotate-12" />
          </div>
          <span className="font-extrabold text-white text-lg tracking-tight">GlobeTrotter</span>
        </div>
        <button onClick={() => setDrawerOpen(true)} className="p-2 rounded-xl bg-slate-800/80 border border-slate-700/60 text-slate-300">
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Drawer */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex animate-fade-in">
          <div onClick={() => setDrawerOpen(false)} className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" />
          <div className="relative w-4/5 max-w-xs bg-slate-900 h-full border-r border-slate-800 p-6 flex flex-col justify-between z-10 shadow-2xl animate-slide-up">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-slate-800">
                <div className="flex items-center gap-2.5">
                  <Plane className="w-6 h-6 text-brand-400" />
                  <span className="font-bold text-white text-lg">Menu</span>
                </div>
                <button onClick={() => setDrawerOpen(false)} className="p-2 rounded-xl text-slate-400 bg-slate-800/60">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="py-6 space-y-1.5 max-h-[70vh] overflow-y-auto no-scrollbar">
                {drawerItems.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => { setActiveTab(item.id); setDrawerOpen(false); }}
                      className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl font-semibold text-xs transition-all ${
                        isActive ? 'bg-brand-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-slate-900/95 backdrop-blur-xl border-t border-slate-800/80 px-2 py-2 flex items-center justify-around">
        {bottomTabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
                isActive ? 'text-brand-400 font-bold scale-105' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.icon}
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </>
  );
};
