import React, { useState } from 'react';
import { useTripContext } from '../../context/TripContext';
import { MOCK_CITIES } from '../../services/mockData';
import {
  Compass,
  Plus,
  Search,
  Calendar,
  DollarSign,
  Users,
  Sparkles,
  ArrowRight,
  MapPin,
  Globe,
  CheckCircle2,
  Heart,
  Flame,
} from 'lucide-react';

export const LandingView: React.FC = () => {
  const { setActiveTab, setSearchQuery, toggleWishlist, wishlist } = useTripContext();

  const [destQuery, setDestQuery] = useState('');
  const [datesQuery, setDatesQuery] = useState('2026-10-01');
  const [budgetQuery, setBudgetQuery] = useState('2500');

  const popularJourneys = [
    { title: 'Japan Explorer', cities: 'Tokyo • Kyoto • Osaka', duration: '8 Days', image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=800&q=80', cost: '$1,950' },
    { title: 'European Escape', cities: 'Paris • Rome • London', duration: '10 Days', image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80', cost: '$2,800' },
    { title: 'Dubai Weekend', cities: 'Dubai', duration: '4 Days', image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80', cost: '$1,400' },
    { title: 'Bali Escape', cities: 'Ubud • Seminyak • Nusa Dua', duration: '7 Days', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80', cost: '$950' },
    { title: 'South India Explorer', cities: 'Mumbai • Kerala • Goa', duration: '9 Days', image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80', cost: '$850' },
  ];

  const handleTravelSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (destQuery) {
      setSearchQuery(destQuery);
    }
    setActiveTab('create-trip');
  };

  return (
    <div className="space-y-16 animate-fadeIn pb-16">
      {/* Hero Section */}
      <div className="relative rounded-3xl bg-gradient-to-r from-navy-950 via-slate-900 to-sky-950 border border-slate-800 p-8 sm:p-14 shadow-2xl overflow-hidden text-center space-y-8">
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>GlobeTrotter — Your Journey, Beautifully Planned</span>
          </span>
          <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight">
            Your next adventure starts here.
          </h1>
          <p className="text-sm sm:text-lg text-slate-300 font-normal leading-relaxed">
            Discover destinations, build personalized multi-city journeys, balance your daily budget, and share every adventure with ease.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              onClick={() => setActiveTab('create-trip')}
              className="flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-brand-600 to-sky-500 hover:from-brand-500 hover:to-sky-400 text-white font-extrabold text-sm shadow-xl shadow-brand-900/40 transition-all scale-105"
            >
              <Plus className="w-5 h-5" /> Start Planning
            </button>
            <button
              onClick={() => setActiveTab('explore')}
              className="flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200 font-bold text-sm backdrop-blur-md transition-all"
            >
              <Compass className="w-5 h-5 text-sky-400" /> Explore Destinations
            </button>
          </div>
        </div>

        {/* Travel Search Component (Requirement 7) */}
        <form
          onSubmit={handleTravelSearch}
          className="relative z-10 max-w-4xl mx-auto p-4 sm:p-5 rounded-3xl bg-slate-900/90 border border-slate-700/80 shadow-2xl backdrop-blur-xl grid grid-cols-1 sm:grid-cols-4 gap-4 text-left"
        >
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Destination</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-brand-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Where to? (e.g. Paris)"
                value={destQuery}
                onChange={(e) => setDestQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Travel Dates</label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-sky-400 absolute left-3 top-3" />
              <input
                type="date"
                value={datesQuery}
                onChange={(e) => setDatesQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Budget Target ($)</label>
            <div className="relative">
              <DollarSign className="w-4 h-4 text-emerald-400 absolute left-3 top-3" />
              <input
                type="number"
                placeholder="2500"
                value={budgetQuery}
                onChange={(e) => setBudgetQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>Build My Trip</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Trending Destinations */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
              <Flame className="w-6 h-6 text-amber-400" /> Trending Destinations
            </h2>
            <p className="text-xs text-slate-400">Handpicked world cities loved by GlobeTrotters</p>
          </div>
          <button
            onClick={() => setActiveTab('explore')}
            className="text-xs font-bold text-brand-400 hover:underline flex items-center gap-1"
          >
            Explore All Destinations <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {MOCK_CITIES.slice(0, 4).map((city) => {
            const isSaved = wishlist.some((w) => w.item.id === city.id);
            return (
              <div
                key={city.id}
                className="group rounded-3xl bg-slate-800/60 border border-slate-700/60 overflow-hidden shadow-xl hover:border-brand-500/50 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
              >
                <div className="relative h-48 overflow-hidden">
                  <img src={city.image} alt={city.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />

                  <button
                    onClick={() => toggleWishlist(city, 'city')}
                    className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md border transition-all ${
                      isSaved ? 'bg-rose-500 border-rose-400 text-white' : 'bg-slate-900/60 border-slate-700 text-slate-300 hover:text-white'
                    }`}
                  >
                    <Heart className="w-4 h-4 fill-current" />
                  </button>

                  <div className="absolute bottom-3 left-4">
                    <h3 className="text-xl font-extrabold text-white leading-none">{city.name}</h3>
                    <p className="text-xs text-slate-300 flex items-center gap-1 mt-1">
                      <MapPin className="w-3 h-3 text-sky-400" /> {city.country}
                    </p>
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">{city.description}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-700/60 text-xs">
                    <span className="font-bold text-emerald-400">${city.costPerDay}/day</span>
                    <button
                      onClick={() => setActiveTab('explore')}
                      className="px-3 py-1.5 rounded-xl bg-brand-600/20 hover:bg-brand-600 border border-brand-500/40 text-brand-300 hover:text-white text-xs font-semibold"
                    >
                      Explore
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Popular Journeys Presets */}
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Globe className="w-6 h-6 text-sky-400" /> Curated Popular Journeys
          </h2>
          <p className="text-xs text-slate-400">Pre-built multi-city itineraries ready for 1-click customization</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {popularJourneys.map((j, idx) => (
            <div
              key={idx}
              onClick={() => setActiveTab('create-trip')}
              className="group cursor-pointer rounded-3xl bg-slate-800/60 border border-slate-700/60 overflow-hidden shadow-xl hover:border-sky-500/50 transition-all duration-300 hover:-translate-y-1"
            >
              <div className="relative h-44 overflow-hidden">
                <img src={j.image} alt={j.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-slate-900/80 text-[10px] font-bold text-sky-300">
                  {j.duration}
                </span>
                <div className="absolute bottom-3 left-4 right-4">
                  <h3 className="text-lg font-extrabold text-white">{j.title}</h3>
                  <p className="text-xs text-slate-300">{j.cities}</p>
                </div>
              </div>
              <div className="p-4 flex items-center justify-between text-xs border-t border-slate-700/60">
                <span className="text-slate-400">Estimated Cost: <strong className="text-emerald-400">{j.cost}</strong></span>
                <span className="text-brand-400 font-bold flex items-center gap-1">Customize <ArrowRight className="w-3.5 h-3.5" /></span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
