import React, { useState } from 'react';
import { useTripContext } from '../../context/TripContext';
import { MOCK_CITIES, MOCK_ACTIVITIES } from '../../services/mockData';
import { City } from '../../types';
import {
  MapPin,
  Compass,
  Star,
  DollarSign,
  Calendar,
  Plus,
  Heart,
  X,
  ArrowRight,
  Sun,
} from 'lucide-react';

export const InteractiveMapView: React.FC = () => {
  const { setOpenActivityModalForCity, toggleWishlist, wishlist, setActiveTab } = useTripContext();
  const [selectedCity, setSelectedCity] = useState<City>(MOCK_CITIES[0]);

  return (
    <div className="space-y-6 animate-fadeIn pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/80 p-6 rounded-3xl border border-slate-800">
        <div>
          <span className="text-[11px] font-bold text-brand-400 uppercase tracking-wider">
            Interactive World Explorer
          </span>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Compass className="w-7 h-7 text-sky-400" /> Explore Destinations Map
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Click any city marker to inspect cost indices, best times to visit, and activities.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* World Map Container (2 Columns) */}
        <div className="lg:col-span-2 relative min-h-[480px] rounded-3xl bg-slate-950 border border-slate-800 p-6 shadow-2xl overflow-hidden flex flex-col justify-between">
          {/* Decorative Map Background Layer */}
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px]" />

          <div className="relative z-10 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" /> Live Destination Pins
            </span>
            <span className="text-xs text-brand-300 font-semibold">{MOCK_CITIES.length} Cities Plotted</span>
          </div>

          {/* SVG Canvas Map Simulation with Markers */}
          <div className="relative w-full h-[360px] my-auto">
            {/* World Map Outline SVG Mockup */}
            <svg viewBox="0 0 1000 500" className="w-full h-full opacity-30 text-slate-600 fill-current">
              <path d="M150,150 Q200,100 350,140 T500,200 T800,150 T900,300 T600,400 T300,350 Z" />
            </svg>

            {/* City Markers overlay */}
            {MOCK_CITIES.map((city, idx) => {
              const isSelected = selectedCity.id === city.id;
              // Simple relative coordinate mapping for visual layout
              const leftPct = ((city.longitude + 180) / 360) * 85 + 5;
              const topPct = ((90 - city.latitude) / 180) * 80 + 10;

              return (
                <div
                  key={city.id}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  onClick={() => setSelectedCity(city)}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group z-20"
                >
                  <div
                    className={`p-2 rounded-full border-2 shadow-xl transition-all duration-300 ${
                      isSelected
                        ? 'bg-brand-500 border-white scale-125 ring-4 ring-brand-500/40 text-white'
                        : 'bg-slate-900 border-brand-400 text-brand-400 hover:scale-110 hover:bg-brand-600 hover:text-white'
                    }`}
                  >
                    <MapPin className="w-4 h-4" />
                  </div>
                  <span className="absolute top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-slate-900/90 backdrop-blur-md border border-slate-700 text-[10px] font-bold text-white whitespace-nowrap shadow-md pointer-events-none">
                    {city.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected City Detail Panel (1 Column) */}
        {selectedCity && (
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-5 shadow-2xl flex flex-col justify-between animate-slide-up">
            <div className="space-y-4">
              <div className="relative h-44 rounded-2xl overflow-hidden">
                <img src={selectedCity.image} alt={selectedCity.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3">
                  <h3 className="text-xl font-extrabold text-white">{selectedCity.name}</h3>
                  <p className="text-xs text-slate-300">{selectedCity.country} • {selectedCity.region}</p>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{selectedCity.description}</p>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-[10px] text-slate-400 block">Cost Index</span>
                  <span className="font-extrabold text-amber-400">{selectedCity.costIndex} (~${selectedCity.costPerDay}/day)</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-[10px] text-slate-400 block">Best Time</span>
                  <span className="font-bold text-sky-300">{selectedCity.bestTimeToVisit}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t border-slate-800">
              <button
                onClick={() => setOpenActivityModalForCity(selectedCity)}
                className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                <span>Discover {selectedCity.name} Activities</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => toggleWishlist(selectedCity, 'city')}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition-all flex items-center justify-center gap-1.5"
              >
                <Heart className="w-4 h-4 text-rose-400" /> Save to Wishlist
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
