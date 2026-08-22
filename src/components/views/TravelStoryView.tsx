import React from 'react';
import { useTripContext } from '../../context/TripContext';
import { useAuth } from '../../context/AuthContext';
import { duplicateTrip, getMemories } from '../../services/db';
import {
  Share2,
  Copy,
  Calendar,
  MapPin,
  Sparkles,
  Heart,
  Globe,
  Camera,
  BookOpen,
} from 'lucide-react';

export const TravelStoryView: React.FC = () => {
  const { user } = useAuth();
  const { selectedTrip, refreshTrips, showToast, setActiveTab } = useTripContext();

  if (!selectedTrip) {
    return (
      <div className="text-center py-20 bg-slate-900/40 rounded-3xl border border-slate-800 space-y-4">
        <BookOpen className="w-12 h-12 text-slate-500 mx-auto" />
        <h3 className="text-lg font-bold text-slate-200">No Travel Story Selected</h3>
        <p className="text-xs text-slate-400">Select a trip from My Trips to open Travel Story magazine view.</p>
        <button
          onClick={() => setActiveTab('my-trips')}
          className="px-5 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-xs"
        >
          View My Trips
        </button>
      </div>
    );
  }

  const memories = getMemories(selectedTrip.id);
  const allActivities = selectedTrip.stops.flatMap((s) => s.activities);

  const handleCopyTrip = () => {
    if (!user) {
      showToast('Please log in to copy this journey', 'warning');
      return;
    }
    const copy = duplicateTrip(selectedTrip.id, user.id);
    refreshTrips();
    showToast(`Copied "${copy.name}" to your account!`, 'success');
    setActiveTab('my-trips');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-fadeIn pb-20">
      {/* Magazine Hero Section */}
      <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-800">
        <div className="h-96 sm:h-[480px] relative">
          <img src={selectedTrip.coverImage} alt={selectedTrip.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

          <div className="absolute top-4 right-4 flex items-center gap-2">
            <button
              onClick={handleCopyTrip}
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-brand-600 to-sky-500 hover:from-brand-500 text-white font-extrabold text-xs shadow-xl flex items-center gap-1.5"
            >
              <Copy className="w-4 h-4" /> Copy Journey
            </button>
          </div>

          <div className="absolute bottom-8 left-8 right-8 space-y-3">
            <span className="px-3.5 py-1 rounded-full bg-brand-500/20 border border-brand-400/40 text-brand-300 text-xs font-extrabold uppercase tracking-widest">
              GlobeTrotter Travel Story Edition
            </span>
            <h1 className="text-3xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight">
              {selectedTrip.name}
            </h1>
            <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
              {selectedTrip.description}
            </p>
            <div className="flex items-center gap-4 text-xs font-bold text-sky-300 pt-2">
              <span>🗓️ {selectedTrip.startDate} — {selectedTrip.endDate}</span>
              <span>📍 {selectedTrip.stops.map((s) => s.cityName).join(' → ')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Route Timeline Story */}
      <div className="space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl font-extrabold text-white">The Journey Route</h2>
          <p className="text-xs text-slate-400">Step-by-step visual story across multi-city stops</p>
        </div>

        {selectedTrip.stops.map((stop, sIdx) => (
          <div key={stop.id} className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 shadow-xl">
            <div className="flex items-center gap-4 border-b border-slate-800 pb-4">
              <span className="w-10 h-10 rounded-full bg-brand-600 text-white font-extrabold text-sm flex items-center justify-center">
                0{sIdx + 1}
              </span>
              <img src={stop.cityImage} alt={stop.cityName} className="w-14 h-14 rounded-2xl object-cover" />
              <div>
                <h3 className="text-xl font-extrabold text-white">{stop.cityName}, {stop.country}</h3>
                <p className="text-xs text-slate-400">{stop.startDate} to {stop.endDate}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {stop.activities.map((act) => (
                <div key={act.id} className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-sky-400">{act.startTime}</span>
                    <span className="font-bold text-emerald-400">${act.cost}</span>
                  </div>
                  <h4 className="font-bold text-slate-100 text-sm">{act.title}</h4>
                  <p className="text-slate-400 text-[11px]">{act.category} • {act.duration}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Photo Memories Gallery */}
      {memories.length > 0 && (
        <div className="space-y-6">
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Camera className="w-6 h-6 text-amber-400" /> Journey Memories & Photo Journal
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {memories.map((m) => (
              <div key={m.id} className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3 shadow-xl">
                <img src={m.photoUrl} alt={m.title} className="w-full h-48 rounded-2xl object-cover" />
                <h3 className="font-bold text-base text-white">{m.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{m.notes}</p>
                <span className="text-[10px] text-slate-500 block font-bold">{m.date} • {m.cityName}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
