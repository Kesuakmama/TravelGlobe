import React from 'react';
import { useTripContext } from '../../context/TripContext';
import { useAuth } from '../../context/AuthContext';
import { duplicateTrip } from '../../services/db';
import {
  Share2,
  Copy,
  Calendar,
  MapPin,
  Clock,
  DollarSign,
  Sparkles,
  CheckCircle2,
  Lock,
  Compass,
  Globe,
} from 'lucide-react';

export const PublicTripView: React.FC = () => {
  const { user } = useAuth();
  const { selectedTrip, refreshTrips, showToast, setActiveTab } = useTripContext();

  if (!selectedTrip) {
    return (
      <div className="text-center py-20 bg-slate-900/40 rounded-3xl border border-slate-800 space-y-4">
        <Share2 className="w-12 h-12 text-slate-500 mx-auto" />
        <h3 className="text-lg font-bold text-slate-200">No Shared Trip Selected</h3>
        <p className="text-xs text-slate-400">Select a trip from My Trips to launch public share view.</p>
        <button
          onClick={() => setActiveTab('my-trips')}
          className="px-5 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-xs"
        >
          View My Trips
        </button>
      </div>
    );
  }

  const handleCopyTripToAccount = () => {
    if (!user) {
      showToast('Please log in to copy this trip to your account', 'warning');
      return;
    }
    const copy = duplicateTrip(selectedTrip.id, user.id);
    refreshTrips();
    showToast(`Copied "${copy.name}" to your account!`, 'success');
    setActiveTab('my-trips');
  };

  const handleCopyLink = () => {
    const url = `${window.location.origin}/share/${selectedTrip.shareCode || selectedTrip.id}`;
    try {
      navigator.clipboard.writeText(url);
      showToast('Public link copied to clipboard!', 'success');
    } catch {
      showToast(`Share URL: ${url}`, 'info');
    }
  };

  const allActivities = selectedTrip.stops.flatMap((s) => s.activities);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn pb-16">
      {/* Banner Notice */}
      <div className="p-4 rounded-2xl bg-sky-950/80 border border-sky-500/40 flex items-center justify-between text-xs font-semibold text-sky-200">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-sky-400" />
          <span>Public Itinerary View — Shared Trip Page</span>
        </div>
        <div className="flex items-center gap-1 text-[11px] text-sky-300">
          <Lock className="w-3.5 h-3.5 text-emerald-400" /> Private Data Hidden
        </div>
      </div>

      {/* Hero Cover Card */}
      <div className="relative rounded-3xl overflow-hidden border border-slate-800 shadow-2xl">
        <div className="h-72 sm:h-96 relative">
          <img
            src={selectedTrip.coverImage}
            alt={selectedTrip.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

          <div className="absolute top-4 right-4 flex items-center gap-2">
            <button
              onClick={handleCopyLink}
              className="px-4 py-2 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-white font-bold text-xs backdrop-blur-md transition-all flex items-center gap-1.5"
            >
              <Share2 className="w-4 h-4 text-sky-400" /> Copy Public Link
            </button>
            <button
              onClick={handleCopyTripToAccount}
              className="px-5 py-2 rounded-2xl bg-gradient-to-r from-brand-600 to-sky-500 hover:from-brand-500 hover:to-sky-400 text-white font-bold text-xs shadow-lg transition-all flex items-center gap-1.5"
            >
              <Copy className="w-4 h-4" /> Copy Trip to My Account
            </button>
          </div>

          <div className="absolute bottom-6 left-6 right-6 space-y-2">
            <div className="flex flex-wrap gap-2">
              {selectedTrip.stops.map((stop) => (
                <span
                  key={stop.id}
                  className="px-3 py-1 rounded-full bg-brand-500/30 border border-brand-400/50 text-brand-200 text-xs font-extrabold"
                >
                  📍 {stop.cityName}, {stop.country}
                </span>
              ))}
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              {selectedTrip.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              {selectedTrip.description}
            </p>
          </div>
        </div>

        {/* Quick Stats Footer */}
        <div className="bg-slate-900 p-5 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block">Travel Dates</span>
            <span className="font-bold text-slate-100">{selectedTrip.startDate} — {selectedTrip.endDate}</span>
          </div>
          <div>
            <span className="text-slate-400 block">Destinations</span>
            <span className="font-bold text-sky-300">{selectedTrip.stops.length} Cities</span>
          </div>
          <div>
            <span className="text-slate-400 block">Total Activities</span>
            <span className="font-bold text-emerald-400">{allActivities.length} Experiences</span>
          </div>
          <div>
            <span className="text-slate-400 block">Estimated Budget</span>
            <span className="font-bold text-amber-300">${selectedTrip.budget.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Itinerary Schedule */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400" /> Day-by-Day Public Itinerary
        </h2>

        {selectedTrip.stops.map((stop, sIdx) => (
          <div key={stop.id} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-800">
              <img src={stop.cityImage} alt={stop.cityName} className="w-10 h-10 rounded-xl object-cover" />
              <div>
                <h3 className="text-lg font-bold text-white">
                  Stop {sIdx + 1}: {stop.cityName}, {stop.country}
                </h3>
                <p className="text-xs text-slate-400">{stop.startDate} to {stop.endDate}</p>
              </div>
            </div>

            <div className="space-y-3">
              {stop.activities.map((act) => (
                <div
                  key={act.id}
                  className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-sky-400">{act.startTime}</span>
                    <div>
                      <h4 className="font-bold text-slate-100 text-sm">{act.title}</h4>
                      <p className="text-slate-400 text-[11px]">{act.category} • {act.duration}</p>
                    </div>
                  </div>
                  <span className="font-extrabold text-emerald-400">${act.cost}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
