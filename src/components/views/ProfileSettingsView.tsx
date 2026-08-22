import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTripContext } from '../../context/TripContext';
import { MOCK_CITIES, MOCK_BADGES } from '../../services/mockData';
import {
  User as UserIcon,
  Globe,
  Lock,
  Save,
  Check,
  MapPin,
  Trash2,
  Award,
  Sparkles,
  Plane,
  Heart,
} from 'lucide-react';

export const ProfileSettingsView: React.FC = () => {
  const { user, updateUser } = useAuth();
  const { showToast, setIsAuthModalOpen, wishlist } = useTripContext();

  const [activeTab, setActiveTab] = useState<'profile' | 'preferences' | 'passport' | 'privacy'>('profile');

  const [name, setName] = useState(user?.name || 'Alex Morgan');
  const [email, setEmail] = useState(user?.email || 'alex@globetrotter.io');
  const [bio, setBio] = useState(user?.bio || 'Passionate world traveler.');
  const [language, setLanguage] = useState(user?.language || 'English (US)');
  const [currency, setCurrency] = useState(user?.currency || 'USD ($)');

  const [publicByDefault, setPublicByDefault] = useState(true);

  const avatars = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
  ];

  if (!user) {
    return (
      <div className="text-center py-20 bg-slate-900/40 rounded-3xl border border-slate-800 space-y-4">
        <UserIcon className="w-12 h-12 text-slate-500 mx-auto" />
        <h3 className="text-lg font-bold text-slate-200">Log In to View Profile Settings</h3>
        <button
          onClick={() => setIsAuthModalOpen(true)}
          className="px-5 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-xs"
        >
          Log In
        </button>
      </div>
    );
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({ name, email, bio, language, currency });
    showToast('Profile settings updated successfully!', 'success');
  };

  const savedCities = MOCK_CITIES.filter((c) => (user.savedCityIds || []).includes(c.id));

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/80 p-6 rounded-3xl border border-slate-800">
        <div className="flex items-center gap-4">
          <img src={user.profileImage} alt={user.name} className="w-16 h-16 rounded-3xl object-cover border-2 border-brand-500 shadow-xl" />
          <div>
            <h1 className="text-2xl font-extrabold text-white">{user.name}</h1>
            <p className="text-xs text-slate-400">{user.email} • {user.role.toUpperCase()} Account</p>
          </div>
        </div>
      </div>

      {/* Tabs Header */}
      <div className="flex rounded-2xl bg-slate-900 p-1.5 border border-slate-800">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'profile' ? 'bg-brand-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <UserIcon className="w-4 h-4" /> Profile
        </button>
        <button
          onClick={() => setActiveTab('passport')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'passport' ? 'bg-brand-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Award className="w-4 h-4 text-amber-400" /> Passport & Badges
        </button>
        <button
          onClick={() => setActiveTab('preferences')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'preferences' ? 'bg-brand-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Globe className="w-4 h-4" /> Preferences
        </button>
        <button
          onClick={() => setActiveTab('privacy')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'privacy' ? 'bg-brand-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Lock className="w-4 h-4" /> Privacy
        </button>
      </div>

      {/* TAB: PROFILE DETAILS */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 shadow-2xl">
          <h2 className="text-lg font-bold text-slate-100">Personal Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2">Select Avatar</label>
              <div className="flex items-center gap-3">
                {avatars.map((url, i) => (
                  <img
                    key={i}
                    src={url}
                    alt="Avatar"
                    onClick={() => updateUser({ profileImage: url })}
                    className={`w-12 h-12 rounded-2xl object-cover cursor-pointer border-2 transition-all ${
                      user.profileImage === url ? 'border-brand-500 scale-110 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-800">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg flex items-center gap-2"
            >
              <Save className="w-4 h-4" /> Save Profile Updates
            </button>
          </div>
        </form>
      )}

      {/* TAB: TRAVEL PASSPORT & BADGES (Requirement 30 & 31) */}
      {activeTab === 'passport' && (
        <div className="space-y-6">
          {/* Visual Passport Stats */}
          <div className="p-8 rounded-3xl bg-gradient-to-r from-navy-950 via-slate-900 to-brand-950 border border-brand-500/30 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-amber-400 uppercase tracking-widest flex items-center gap-2">
                <Plane className="w-4 h-4" /> Official GlobeTrotter Passport
              </span>
              <span className="text-xs text-slate-400 font-mono">ID: GT-PASSPORT-8842</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                <span className="text-2xl sm:text-3xl font-extrabold text-white">34</span>
                <span className="text-[10px] text-slate-400 block font-bold uppercase mt-1">Total Trips</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                <span className="text-2xl sm:text-3xl font-extrabold text-sky-400">18</span>
                <span className="text-[10px] text-slate-400 block font-bold uppercase mt-1">Cities Visited</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                <span className="text-2xl sm:text-3xl font-extrabold text-emerald-400">12</span>
                <span className="text-[10px] text-slate-400 block font-bold uppercase mt-1">Countries</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                <span className="text-2xl sm:text-3xl font-extrabold text-amber-400">48</span>
                <span className="text-[10px] text-slate-400 block font-bold uppercase mt-1">Activities</span>
              </div>
            </div>
          </div>

          {/* Travel Badges Showcase */}
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" /> Unlockable Travel Badges
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {MOCK_BADGES.map((b) => (
                <div
                  key={b.id}
                  className={`p-4 rounded-2xl border flex items-start gap-3 transition-all ${
                    b.unlocked
                      ? 'bg-amber-950/20 border-amber-500/40 text-slate-100 shadow-md'
                      : 'bg-slate-800/30 border-slate-800 text-slate-500 opacity-60'
                  }`}
                >
                  <span className="text-3xl p-2 rounded-xl bg-slate-900">{b.icon}</span>
                  <div>
                    <h4 className="font-bold text-xs text-white">{b.title}</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{b.description}</p>
                    {b.unlocked && <span className="text-[9px] text-emerald-400 font-bold block mt-1">✓ Unlocked</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: PREFERENCES */}
      {activeTab === 'preferences' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
          <h2 className="text-lg font-bold text-slate-100">Regional Preferences</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-bold mb-1.5">Language</label>
              <select value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100">
                <option>English (US)</option>
                <option>English (UK)</option>
                <option>French (Français)</option>
                <option>Spanish (Español)</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-bold mb-1.5">Currency Display</label>
              <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100">
                <option>USD ($)</option>
                <option>EUR (€)</option>
                <option>GBP (£)</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* TAB: PRIVACY */}
      {activeTab === 'privacy' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 text-xs">
          <h2 className="text-lg font-bold text-slate-100">Privacy Settings</h2>
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60">
            <div>
              <span className="font-bold text-white block">Make Trips Public by Default</span>
              <span className="text-[11px] text-slate-400">Allow shared links to show day-by-day itineraries</span>
            </div>
            <input type="checkbox" checked={publicByDefault} onChange={(e) => setPublicByDefault(e.target.checked)} className="w-5 h-5 accent-brand-500" />
          </div>
        </div>
      )}
    </div>
  );
};
