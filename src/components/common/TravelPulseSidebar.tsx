import React from 'react';
import { useTripContext } from '../../context/TripContext';
import { getWeatherForCity, getBudgetSummary } from '../../services/db';
import {
  Activity as ActivityIcon,
  Sun,
  CloudRain,
  Compass,
  Footprints,
  Clock,
  Sparkles,
} from 'lucide-react';

export const TravelPulseSidebar: React.FC = () => {
  const { selectedTrip, setActiveTab, setOpenActivityModalForCity } = useTripContext();

  if (!selectedTrip) return null;

  const firstCityId = selectedTrip.stops[0]?.cityId || 'city-1';
  const cityName = selectedTrip.stops[0]?.cityName || 'Paris';
  const weather = getWeatherForCity(firstCityId);
  const summary = getBudgetSummary(selectedTrip);
  const totalActivities = selectedTrip.stops.reduce((acc, s) => acc + s.activities.length, 0);

  return (
    <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-5 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <span className="text-xs font-extrabold text-brand-400 flex items-center gap-1.5 uppercase tracking-wider">
          <ActivityIcon className="w-4 h-4 text-sky-400" /> Travel Pulse
        </span>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-300">
          Live Context
        </span>
      </div>

      {/* Weather Widget */}
      <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between text-xs">
        <div>
          <span className="text-slate-400 block text-[10px]">Destination Weather</span>
          <span className="font-bold text-slate-100">{cityName} • {weather.tempC}°C</span>
          <p className="text-[10px] text-sky-300 font-semibold">{weather.condition}</p>
        </div>
        <span className="text-2xl">{weather.icon}</span>
      </div>

      {/* Daily Pace & Distance Stats */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60">
          <span className="text-[10px] text-slate-400 block flex items-center gap-1">
            <Footprints className="w-3 h-3 text-emerald-400" /> Walking
          </span>
          <span className="font-extrabold text-white">~4.8 km/day</span>
        </div>
        <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60">
          <span className="text-[10px] text-slate-400 block flex items-center gap-1">
            <Clock className="w-3 h-3 text-amber-400" /> Free Window
          </span>
          <span className="font-extrabold text-amber-300">2.5 Hours</span>
        </div>
      </div>

      {/* Smart Suggestion Banner */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-brand-950/60 to-sky-950/60 border border-brand-500/30 space-y-2 text-xs">
        <div className="flex items-center gap-1.5 text-amber-400 font-bold text-[11px]">
          <Sparkles className="w-3.5 h-3.5" /> Pulse Suggestion
        </div>
        <p className="text-slate-300 leading-relaxed text-[11px]">
          You have 2.5 hours free this afternoon in {cityName}. Consider visiting local hidden tea rooms nearby!
        </p>
        <button
          onClick={() => setActiveTab('explore')}
          className="text-[10px] font-bold text-brand-400 hover:underline"
        >
          Discover nearby experiences →
        </button>
      </div>
    </div>
  );
};
