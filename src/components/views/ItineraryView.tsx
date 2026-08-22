import React, { useState } from 'react';
import { useTripContext } from '../../context/TripContext';
import {
  Calendar as CalendarIcon,
  Clock,
  DollarSign,
  MapPin,
  Share2,
  Edit,
  List as ListIcon,
  Grid,
  CheckCircle2,
  ArrowRight,
  Printer,
  Sparkles,
} from 'lucide-react';

export const ItineraryView: React.FC = () => {
  const { selectedTrip, setActiveTab } = useTripContext();
  const [viewMode, setViewMode] = useState<'timeline' | 'calendar' | 'list'>('timeline');

  if (!selectedTrip) {
    return (
      <div className="text-center py-20 bg-slate-900/40 rounded-3xl border border-slate-800 space-y-4">
        <MapPin className="w-12 h-12 text-slate-500 mx-auto" />
        <h3 className="text-lg font-bold text-slate-200">No Trip Selected</h3>
        <p className="text-xs text-slate-400">Select a trip from My Trips to visualize its itinerary.</p>
        <button
          onClick={() => setActiveTab('my-trips')}
          className="px-5 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-xs"
        >
          View My Trips
        </button>
      </div>
    );
  }

  const allActivities = selectedTrip.stops.flatMap((s) => s.activities);
  const totalCost = allActivities.reduce((acc, a) => acc + (a.cost || 0), 0);

  return (
    <div className="space-y-8 animate-fadeIn pb-16">
      {/* Hero Trip Header */}
      <div className="relative rounded-3xl overflow-hidden border border-slate-800 shadow-2xl">
        <div className="h-64 sm:h-80 relative">
          <img
            src={selectedTrip.coverImage}
            alt={selectedTrip.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

          <div className="absolute top-4 right-4 flex items-center gap-2">
            <button
              onClick={() => setActiveTab('itinerary-builder')}
              className="px-4 py-2 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-white font-bold text-xs backdrop-blur-md transition-all flex items-center gap-1.5"
            >
              <Edit className="w-4 h-4 text-sky-400" /> Edit Itinerary
            </button>
            <button
              onClick={() => setActiveTab('shared')}
              className="px-4 py-2 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg transition-all flex items-center gap-1.5"
            >
              <Share2 className="w-4 h-4" /> Share Trip
            </button>
          </div>

          <div className="absolute bottom-6 left-6 right-6 space-y-2">
            <div className="flex items-center gap-2">
              {selectedTrip.stops.map((stop) => (
                <span
                  key={stop.id}
                  className="px-3 py-1 rounded-full bg-brand-500/20 border border-brand-400/40 text-brand-300 text-xs font-extrabold"
                >
                  📍 {stop.cityName}
                </span>
              ))}
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              {selectedTrip.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              {selectedTrip.description}
            </p>
          </div>
        </div>

        {/* Quick Stats Bar */}
        <div className="bg-slate-900 p-4 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block">Dates</span>
            <span className="font-bold text-slate-100 flex items-center gap-1">
              <CalendarIcon className="w-3.5 h-3.5 text-brand-400" />
              {selectedTrip.startDate} — {selectedTrip.endDate}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block">Planned Budget</span>
            <span className="font-bold text-emerald-400">${selectedTrip.budget.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-slate-400 block">Scheduled Activities</span>
            <span className="font-bold text-sky-300">{allActivities.length} Activities</span>
          </div>
          <div>
            <span className="text-slate-400 block">Activities Total Cost</span>
            <span className="font-bold text-amber-300">${totalCost.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* View Switcher Controls (Requirement 10: Timeline | Calendar | List) */}
      <div className="flex items-center justify-between bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
        <span className="text-xs font-bold text-slate-300">Itinerary View Mode</span>
        <div className="flex items-center rounded-xl bg-slate-800 p-1 border border-slate-700">
          <button
            onClick={() => setViewMode('timeline')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              viewMode === 'timeline' ? 'bg-brand-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" /> Timeline
          </button>
          <button
            onClick={() => setViewMode('calendar')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              viewMode === 'calendar' ? 'bg-brand-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CalendarIcon className="w-3.5 h-3.5" /> Calendar
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              viewMode === 'list' ? 'bg-brand-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ListIcon className="w-3.5 h-3.5" /> List
          </button>
        </div>
      </div>

      {/* VIEW MODE 1: TIMELINE */}
      {viewMode === 'timeline' && (
        <div className="space-y-8">
          {selectedTrip.stops.map((stop, sIdx) => (
            <div key={stop.id} className="space-y-4">
              {/* City Section Banner */}
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-slate-800/80 border border-slate-700">
                <img
                  src={stop.cityImage}
                  alt={stop.cityName}
                  className="w-10 h-10 rounded-xl object-cover"
                />
                <div>
                  <h2 className="text-lg font-bold text-white">
                    Day {sIdx * 3 + 1} to Day {sIdx * 3 + 3} — {stop.cityName}, {stop.country}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {stop.startDate} to {stop.endDate}
                  </p>
                </div>
              </div>

              {/* Day-by-Day Timeline Items */}
              <div className="relative pl-6 sm:pl-8 space-y-6 border-l-2 border-brand-500/40 ml-4">
                {stop.activities.map((act) => (
                  <div key={act.id} className="relative group">
                    {/* Timeline Node Icon */}
                    <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-6 h-6 rounded-full bg-slate-900 border-2 border-brand-400 flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-brand-400 group-hover:scale-150 transition-transform" />
                    </div>

                    {/* Activity Card */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-slate-800/60 border border-slate-700/60 hover:border-brand-500/50 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-md">
                      <div className="flex items-start gap-4">
                        {act.image && (
                          <img
                            src={act.image}
                            alt={act.title}
                            className="w-16 h-16 rounded-2xl object-cover shrink-0"
                          />
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-sky-400 text-xs px-2 py-0.5 rounded-md bg-slate-900">
                              {act.startTime}
                            </span>
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-brand-500/20 text-brand-300">
                              {act.category}
                            </span>
                          </div>
                          <h3 className="text-base font-bold text-white mt-1">{act.title}</h3>
                          <p className="text-xs text-slate-400 flex items-center gap-3 mt-1">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-slate-400" /> {act.duration}
                            </span>
                            <span className="text-emerald-400 font-bold">${act.cost}</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* VIEW MODE 2: CALENDAR GRID */}
      {viewMode === 'calendar' && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-200">Trip Schedule Calendar Grid</h3>
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400 py-2 border-b border-slate-800">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: 14 }).map((_, i) => {
              const dayNum = i + 1;
              const hasEvents = i >= 2 && i <= 8;

              return (
                <div
                  key={i}
                  className={`min-h-[90px] p-2 rounded-2xl border text-xs flex flex-col justify-between ${
                    hasEvents
                      ? 'bg-brand-950/40 border-brand-500/40 text-white'
                      : 'bg-slate-800/30 border-slate-800 text-slate-500'
                  }`}
                >
                  <span className="font-bold text-slate-400">{dayNum} Sep</span>
                  {hasEvents && (
                    <div className="space-y-1">
                      <div className="p-1 rounded bg-brand-600 text-[10px] font-bold truncate">
                        Paris Tours
                      </div>
                      <div className="p-1 rounded bg-emerald-700 text-[10px] font-bold truncate">
                        2 Activities
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW MODE 3: SIMPLE LIST */}
      {viewMode === 'list' && (
        <div className="space-y-3">
          {allActivities.map((act) => (
            <div
              key={act.id}
              className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono font-bold text-sky-400">{act.startTime}</span>
                <div>
                  <h4 className="font-bold text-slate-100">{act.title}</h4>
                  <span className="text-[11px] text-slate-400">{act.category} • {act.duration}</span>
                </div>
              </div>
              <span className="font-bold text-emerald-400 text-sm">${act.cost}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
