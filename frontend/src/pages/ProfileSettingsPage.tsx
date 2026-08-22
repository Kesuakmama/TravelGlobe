import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { City } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useToast } from '../components/ui/Toast';
import { User, Globe, Bookmark, Trash2, Shield, Heart } from 'lucide-react';

export const ProfileSettingsPage: React.FC = () => {
  const { user, updateUser, logout } = useAuth();
  const { success, error } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [profileImage, setProfileImage] = useState(user?.profileImage || '');
  const [language, setLanguage] = useState(user?.language || 'en');
  const [travelStyle, setTravelStyle] = useState(user?.travelStyle || 'Explorer');
  const [savedCities, setSavedCities] = useState<City[]>([]);
  const [saving, setSaving] = useState(false);

  const sampleAvatars = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&auto=format&fit=crop&q=80',
  ];

  useEffect(() => {
    loadSavedCities();
  }, []);

  const loadSavedCities = async () => {
    try {
      const res = await api.getSavedCities();
      setSavedCities(res.savedCities || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await api.updateProfile({
        name,
        profileImage,
        language,
        travelStyle,
      });
      updateUser(res.user);
      success('Profile updated successfully!');
    } catch (err: any) {
      error(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveSavedCity = async (cityId: string) => {
    try {
      await api.toggleSaveCity(cityId);
      setSavedCities(savedCities.filter((c) => c.id !== cityId));
      success('Removed from saved destinations');
    } catch (err: any) {
      error('Failed to remove');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Account & Travel Profile</h1>
        <p className="text-xs text-slate-500">Manage your profile information, language, and saved destinations.</p>
      </div>

      {/* Edit Profile Form */}
      <form onSubmit={handleSaveProfile} className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
          <img
            src={profileImage || sampleAvatars[0]}
            alt={name}
            className="h-16 w-16 rounded-2xl object-cover ring-2 ring-emerald-500/30"
          />
          <div>
            <h3 className="text-base font-bold text-slate-900">{user?.name}</h3>
            <p className="text-xs text-slate-500">{user?.email}</p>
            <span className="inline-block mt-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              Role: {user?.role}
            </span>
          </div>
        </div>

        {/* Avatar Picker */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
            Choose Profile Avatar
          </label>
          <div className="flex items-center gap-3">
            {sampleAvatars.map((url, idx) => (
              <img
                key={idx}
                src={url}
                alt="avatar"
                onClick={() => setProfileImage(url)}
                className={`h-12 w-12 rounded-xl object-cover cursor-pointer border-2 transition-all ${
                  profileImage === url ? 'border-emerald-600 ring-2 ring-emerald-500/30 scale-105' : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              />
            ))}
          </div>
        </div>

        <Input
          label="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Preferred Travel Persona
            </label>
            <select
              value={travelStyle}
              onChange={(e) => setTravelStyle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none"
            >
              <option value="Adventurer">🎒 Adventurer & Trekker</option>
              <option value="Luxury Explorer">✨ Luxury & Resort Explorer</option>
              <option value="Cultural Historian">🏛️ Cultural & Art Historian</option>
              <option value="Foodie Traveler">🍜 Gourmet & Food Explorer</option>
              <option value="Digital Nomad">💻 Digital Nomad</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Language Preference
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none"
            >
              <option value="en">English (US)</option>
              <option value="es">Español (Spanish)</option>
              <option value="fr">Français (French)</option>
              <option value="de">Deutsch (German)</option>
              <option value="ja">日本語 (Japanese)</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-3 border-t border-slate-100">
          <Button variant="primary" type="submit" loading={saving}>
            Save Changes
          </Button>
        </div>
      </form>

      {/* Saved Destinations Bookmarks */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Bookmark className="h-5 w-5 text-emerald-600" />
          <h3 className="text-lg font-bold text-slate-900">Saved Bucket List Destinations ({savedCities.length})</h3>
        </div>

        {savedCities.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {savedCities.map((city) => (
              <div key={city.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div className="flex items-center gap-3">
                  <img src={city.image} alt={city.name} className="h-11 w-11 rounded-lg object-cover" />
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{city.name}</h4>
                    <p className="text-xs text-slate-500">{city.country} • {city.region}</p>
                  </div>
                </div>

                <button
                  onClick={() => handleRemoveSavedCity(city.id)}
                  className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                  title="Remove"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic py-4">No saved destinations yet. Bookmark cities in the Explore tab!</p>
        )}
      </div>

      {/* Danger Zone */}
      <div className="rounded-3xl border border-rose-200 bg-rose-50/50 p-6 space-y-3">
        <h4 className="text-sm font-bold text-rose-900">Danger Zone</h4>
        <p className="text-xs text-rose-700">Sign out or reset demo session state.</p>
        <div className="pt-2">
          <Button variant="danger" size="sm" onClick={logout}>
            Sign Out of Account
          </Button>
        </div>
      </div>
    </div>
  );
};
