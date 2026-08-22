import React from 'react';
import { useTripContext } from '../../context/TripContext';
import { MOCK_CITIES, MOCK_ACTIVITIES } from '../../services/mockData';
import { Search, X, MapPin, Sparkles, Map, Heart } from 'lucide-react';

export const GlobalSearchModal: React.FC = () => {
  const {
    isGlobalSearchOpen,
    setIsGlobalSearchOpen,
    searchQuery,
    setSearchQuery,
    trips,
    wishlist,
    setActiveTab,
    setSelectedTripId,
    setOpenActivityModalForCity,
  } = useTripContext();

  if (!isGlobalSearchOpen) return null;

  const matchedCities = MOCK_CITIES.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const matchedActivities = MOCK_ACTIVITIES.filter((a) =>
    a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const matchedTrips = trips.filter((t) =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl p-6 max-w-2xl w-full shadow-2xl space-y-4 animate-slide-up">
        {/* Search Bar */}
        <div className="flex items-center gap-3 pb-3 border-b border-slate-800">
          <Search className="w-5 h-5 text-brand-400" />
          <input
            type="text"
            autoFocus
            placeholder="Search cities, activities, trips, wishlist items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-slate-100 text-sm focus:outline-none placeholder:text-slate-500 font-medium"
          />
          <button
            onClick={() => setIsGlobalSearchOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Categorized Results */}
        <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-1 no-scrollbar text-xs">
          {/* Cities Section */}
          {matchedCities.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-sky-400" /> Cities ({matchedCities.length})
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {matchedCities.slice(0, 4).map((c) => (
                  <div
                    key={c.id}
                    onClick={() => {
                      setOpenActivityModalForCity(c);
                      setIsGlobalSearchOpen(false);
                    }}
                    className="p-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 cursor-pointer flex items-center gap-3"
                  >
                    <img src={c.image} alt={c.name} className="w-10 h-10 rounded-lg object-cover" />
                    <div>
                      <h5 className="font-bold text-slate-100">{c.name}</h5>
                      <span className="text-[10px] text-slate-400">{c.country} • {c.costIndex}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Activities Section */}
          {matchedActivities.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Activities ({matchedActivities.length})
              </h4>
              <div className="space-y-1.5">
                {matchedActivities.slice(0, 3).map((a) => (
                  <div
                    key={a.id}
                    onClick={() => {
                      setActiveTab('explore');
                      setIsGlobalSearchOpen(false);
                    }}
                    className="p-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 cursor-pointer flex items-center justify-between"
                  >
                    <span className="font-bold text-slate-100">{a.name}</span>
                    <span className="text-emerald-400 font-bold">${a.cost}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Trips Section */}
          {matchedTrips.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Map className="w-3.5 h-3.5 text-brand-400" /> Journeys ({matchedTrips.length})
              </h4>
              <div className="space-y-1.5">
                {matchedTrips.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => {
                      setSelectedTripId(t.id);
                      setActiveTab('itinerary-view');
                      setIsGlobalSearchOpen(false);
                    }}
                    className="p-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 cursor-pointer flex items-center justify-between"
                  >
                    <span className="font-bold text-slate-100">{t.name}</span>
                    <span className="text-sky-400">{t.startDate}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
