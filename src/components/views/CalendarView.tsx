import React, { useState } from 'react';
import { useTripContext } from '../../context/TripContext';
import {
  Calendar as CalendarIcon,
  Clock,
  Clock3,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Plus,
  Layers,
} from 'lucide-react';

export const CalendarView: React.FC = () => {
  const { selectedTrip, trips, setActiveTab } = useTripContext();
  const [viewType, setViewType] = useState<'calendar' | 'vertical'>('calendar');
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);

  const activeTrip = selectedTrip || trips[0];

  if (!activeTrip) {
    return (
      <div className="text-center py-20 bg-slate-900/40 rounded-3xl border border-slate-800 space-y-4">
        <CalendarIcon className="w-12 h-12 text-slate-500 mx-auto" />
        <h3 className="text-lg font-bold text-slate-200">No Trip Schedule Available</h3>
        <p className="text-xs text-slate-400">Plan a trip to view its interactive calendar & timeline.</p>
        <button
          onClick={() => setActiveTab('create-trip')}
          className="px-5 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-xs"
        >
          Plan New Trip
        </button>
      </div>
    );
  }

  const allActivities = activeTrip.stops.flatMap((s) => s.activities);

  return (
    <div className="space-y-8 animate-fadeIn pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/80 p-6 rounded-3xl border border-slate-800">
        <div>
          <span className="text-[11px] font-bold text-brand-400 uppercase tracking-wider">
            Interactive Timeline & Calendar
          </span>
          <h1 className="text-2xl font-extrabold text-white">
            Trip Calendar — {activeTrip.name}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {activeTrip.startDate} to {activeTrip.endDate} • {allActivities.length} Scheduled Events
          </p>
        </div>

        {/* View Switcher Toggle */}
        <div className="flex items-center rounded-2xl bg-slate-800 p-1 border border-slate-700">
          <button
            onClick={() => setViewType('calendar')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              viewType === 'calendar' ? 'bg-brand-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CalendarIcon className="w-4 h-4" /> Calendar View
          </button>
          <button
            onClick={() => setViewType('vertical')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              viewType === 'vertical' ? 'bg-brand-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" /> Vertical Timeline View
          </button>
        </div>
      </div>

      {/* CALENDAR VIEW MODE */}
      {viewType === 'calendar' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">September 2026</h2>
              <div className="flex items-center gap-2">
                <button className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400 py-2 border-b border-slate-800">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: 28 }).map((_, idx) => {
                const day = idx + 1;
                const isTripSpan = day >= 10 && day <= 17;
                const isSelected = selectedDayIndex === day;

                return (
                  <div
                    key={day}
                    onClick={() => setSelectedDayIndex(day)}
                    className={`min-h-[100px] p-2.5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'bg-brand-600/30 border-brand-400 text-white ring-2 ring-brand-500/50 shadow-lg'
                        : isTripSpan
                        ? 'bg-brand-950/40 border-brand-500/40 text-slate-100'
                        : 'bg-slate-800/30 border-slate-800 text-slate-500 hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs">{day}</span>
                      {isTripSpan && (
                        <span className="w-2 h-2 rounded-full bg-brand-400" />
                      )}
                    </div>

                    {isTripSpan && (
                      <div className="space-y-1 mt-2">
                        <div className="p-1 rounded bg-brand-600 text-[10px] font-bold text-white truncate">
                          {day <= 13 ? 'Paris Stop' : 'Rome Stop'}
                        </div>
                        <div className="p-1 rounded bg-sky-950 text-[10px] text-sky-300 font-semibold truncate">
                          {day === 11 ? 'Eiffel Tower' : day === 12 ? 'Louvre Museum' : 'Colosseum'}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* VERTICAL TIMELINE VIEW MODE */}
      {viewType === 'vertical' && (
        <div className="space-y-8">
          {activeTrip.stops.map((stop) => (
            <div key={stop.id} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
              <div className="flex items-center gap-3">
                <img src={stop.cityImage} alt={stop.cityName} className="w-12 h-12 rounded-2xl object-cover" />
                <div>
                  <h3 className="text-lg font-bold text-white">{stop.cityName}, {stop.country}</h3>
                  <p className="text-xs text-slate-400">{stop.startDate} to {stop.endDate}</p>
                </div>
              </div>

              <div className="relative pl-6 space-y-6 border-l-2 border-brand-500/40 ml-4">
                {stop.activities.map((act) => (
                  <div key={act.id} className="relative">
                    <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-brand-500 ring-4 ring-slate-900" />
                    <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-mono font-bold text-sky-400 block mb-1">{act.startTime}</span>
                        <h4 className="font-bold text-slate-100 text-sm">{act.title}</h4>
                        <span className="text-slate-400">{act.category} • {act.duration}</span>
                      </div>
                      <span className="font-extrabold text-emerald-400 text-sm">${act.cost}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
