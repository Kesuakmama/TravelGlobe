import React, { useState } from 'react';
import { useTripContext } from '../../context/TripContext';
import { MOCK_CITIES } from '../../services/mockData';
import { City } from '../../types';
import {
  Search,
  Compass,
  MapPin,
  Sparkles,
  Filter,
  DollarSign,
  Star,
  Plus,
  ArrowRight,
  Sun,
  Globe,
} from 'lucide-react';

export const CityExploreView: React.FC = () => {
  const { searchQuery, setSearchQuery, setOpenActivityModalForCity, setActiveTab } = useTripContext();

  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [costFilter, setCostFilter] = useState<string>('All');

  const filteredCities = MOCK_CITIES.filter((city) => {
    const matchesSearch =
      city.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      city.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
      city.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRegion = regionFilter === 'All' || city.region === regionFilter;
    const matchesCost = costFilter === 'All' || city.costIndex === costFilter;

    return matchesSearch && matchesRegion && matchesCost;
  });

  return (
    <div className="space-y-8 animate-fadeIn pb-16">
      {/* Hero Destination Search Header */}
      <div className="relative rounded-3xl bg-gradient-to-r from-navy-950 via-slate-900 to-sky-950 border border-slate-800 p-8 sm:p-12 shadow-2xl text-center space-y-6 overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-3 max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-semibold">
            <Compass className="w-4 h-4 text-sky-400" />
            <span>Destination Intelligence</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Where do you want to go?
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Explore world-class cities, cost indices, and curated activity catalogs.
          </p>

          {/* Big Search Input */}
          <div className="relative max-w-xl mx-auto pt-2">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-5" />
            <input
              type="text"
              placeholder="Search Paris, Tokyo, Dubai, Rome..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-900/90 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-brand-500 shadow-2xl"
            />
          </div>
        </div>
      </div>

      {/* Region & Cost Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-3xl border border-slate-800">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full sm:w-auto">
          <span className="text-xs font-bold text-slate-400 mr-2 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Region:
          </span>
          {['All', 'Europe', 'Asia', 'Americas', 'Middle East'].map((reg) => (
            <button
              key={reg}
              onClick={() => setRegionFilter(reg)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                regionFilter === reg
                  ? 'bg-brand-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {reg}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-400 mr-1">Cost Index:</span>
          {['All', '$', '$$', '$$$', '$$$$'].map((cost) => (
            <button
              key={cost}
              onClick={() => setCostFilter(cost)}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                costFilter === cost
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cost}
            </button>
          ))}
        </div>
      </div>

      {/* Cities Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCities.map((city) => (
          <div
            key={city.id}
            className="group rounded-3xl bg-slate-800/60 border border-slate-700/60 overflow-hidden shadow-xl hover:border-brand-500/50 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
          >
            {/* City Image */}
            <div className="relative h-52 overflow-hidden">
              <img
                src={city.image}
                alt={city.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

              <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-md text-xs font-bold text-amber-400">
                Cost Index: {city.costIndex}
              </div>

              <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-brand-600/90 text-xs font-bold text-white flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                {(city.popularity / 20).toFixed(1)}
              </div>

              <div className="absolute bottom-4 left-4 right-4">
                <h3 className="text-xl font-extrabold text-white leading-none">{city.name}</h3>
                <p className="text-xs text-slate-300 flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-sky-400" /> {city.country} • {city.region}
                </p>
              </div>
            </div>

            {/* Description & Details */}
            <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
              <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">
                {city.description}
              </p>

              {/* Popular Highlights Tags */}
              <div className="flex flex-wrap gap-1.5">
                {city.popularFor.map((tag, idx) => (
                  <span
                    key={idx}
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-700/60 text-slate-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Bottom Card Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-700/60 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block">Est. Daily Cost</span>
                  <span className="font-bold text-emerald-400">${city.costPerDay}/day</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setOpenActivityModalForCity(city)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-brand-600 to-sky-500 hover:from-brand-500 hover:to-sky-400 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1"
                  >
                    <span>Activities</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
