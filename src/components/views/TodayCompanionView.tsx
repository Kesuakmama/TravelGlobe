import React from 'react';
import { useTripContext } from '../../context/TripContext';
import { getWeatherForCity } from '../../services/db';
import {
  Calendar as CalendarIcon,
  Clock,
  Footprints,
  Sun,
  MapPin,
  Sparkles,
  CheckCircle2,
  Coffee,
  ArrowRight,
} from 'lucide-react';

export const TodayCompanionView: React.FC = () => {
  const { selectedTrip, trips, setActiveTab, setOpenActivityModalForCity } = useTripContext();

  const activeTrip = selectedTrip || trips[0];

  if (!activeTrip) {
    return (
      <div className="text-center py-20 bg-slate-900/40 rounded-3xl border border-slate-800 space-y-4">
        <CalendarIcon className="w-12 h-12 text-slate-500 mx-auto" />
        <h3 className="text-lg font-bold text-slate-200">No Active Trip Today</h3>
        <p className="text-xs text-slate-400">Plan a journey to unlock your personal TODAY travel companion.</p>
        <button
          onClick={() => setActiveTab('create-trip')}
          className="px-5 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-xs"
        >
          Plan New Trip
        </button>
      </div>
    );
  }

  const currentStop = activeTrip.stops[0];
  const cityName = currentStop?.cityName || 'Paris';
  const weather = getWeatherForCity(currentStop?.cityId || 'city-1');
  const todayActivities = currentStop?.activities || [];

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn pb-16">
      {/* Today Hero Banner */}
      <div className="relative rounded-3xl bg-gradient-to-r from-navy-950 via-slate-900 to-sky-950 border border-slate-800 p-8 shadow-2xl overflow-hidden space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-bold mb-2">
              <Sparkles className="w-4 h-4 text-amber-400" /> Personal Travel Companion
            </span>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Today in {cityName}
            </h1>
            <p className="text-xs text-slate-300 mt-1">
              Saturday, September 11, 2026 • Journey: {activeTrip.name}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-700/60 backdrop-blur-md flex items-center gap-3 text-xs">
            <span className="text-3xl">{weather.icon}</span>
            <div>
              <span className="font-extrabold text-white block text-sm">{weather.tempC}°C</span>
              <span className="text-slate-300">{weather.condition}</span>
            </div>
          </div>
        </div>

        {/* Quick Vibe Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-800/80 text-xs">
          <div className="p-3 rounded-2xl bg-slate-800/50 border border-slate-700/50">
            <span className="text-slate-400 block text-[10px]">Today's Walking</span>
            <span className="font-bold text-white flex items-center gap-1">
              <Footprints className="w-3.5 h-3.5 text-emerald-400" /> ~4.5 km
            </span>
          </div>
          <div className="p-3 rounded-2xl bg-slate-800/50 border border-slate-700/50">
            <span className="text-slate-400 block text-[10px]">Free Window</span>
            <span className="font-bold text-amber-300 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-400" /> 2.5 Hours Free
            </span>
          </div>
          <div className="p-3 rounded-2xl bg-slate-800/50 border border-slate-700/50">
            <span className="text-slate-400 block text-[10px]">Scheduled Items</span>
            <span className="font-bold text-sky-300">{todayActivities.length} Experiences</span>
          </div>
          <div className="p-3 rounded-2xl bg-slate-800/50 border border-slate-700/50">
            <span className="text-slate-400 block text-[10px]">Est. Today Spending</span>
            <span className="font-bold text-emerald-400">$145 Total</span>
          </div>
        </div>
      </div>

      {/* Today's Schedule Timeline */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-brand-400" /> Today's Activity Timeline
          </h2>
          <button
            onClick={() => setActiveTab('itinerary-builder')}
            className="text-xs font-bold text-brand-400 hover:underline"
          >
            Edit Schedule →
          </button>
        </div>

        <div className="space-y-4">
          {todayActivities.map((act, idx) => (
            <div
              key={act.id}
              className="p-5 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl hover:border-brand-500/50 transition-all"
            >
              <div className="flex items-center gap-4">
                <span className="font-mono font-extrabold text-sky-400 text-sm px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700">
                  {act.startTime}
                </span>
                <div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-brand-500/20 text-brand-300">
                    {act.category}
                  </span>
                  <h3 className="text-base font-bold text-white mt-1">{act.title}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Duration: {act.duration} • Cost: ${act.cost}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300">
                  Upcoming Next
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
