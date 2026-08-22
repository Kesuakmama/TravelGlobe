import React, { useState } from 'react';
import { useTripContext } from '../../context/TripContext';
import { getActivitiesByCity, addActivityToStop } from '../../services/db';
import { ActivityCategory } from '../../types';
import {
  X,
  Sparkles,
  Clock,
  DollarSign,
  Plus,
  Check,
  Star,
  MapPin,
  Filter,
} from 'lucide-react';

export const ActivitySearchModal: React.FC = () => {
  const {
    openActivityModalForCity,
    setOpenActivityModalForCity,
    selectedTrip,
    refreshTrips,
    showToast,
    setActiveTab,
  } = useTripContext();

  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [addedActivityIds, setAddedActivityIds] = useState<string[]>([]);

  if (!openActivityModalForCity) return null;

  const cityActivities = getActivitiesByCity(openActivityModalForCity.id);

  const categories: Array<'All' | ActivityCategory> = [
    'All',
    'Sightseeing',
    'Food',
    'Adventure',
    'Culture',
    'Shopping',
    'Entertainment',
    'Nature',
  ];

  const filteredActivities = cityActivities.filter((act) => {
    return categoryFilter === 'All' || act.category === categoryFilter;
  });

  const handleAddActivityToCurrentTrip = (act: any) => {
    if (!selectedTrip) {
      showToast('Please create or select a trip first', 'warning');
      setActiveTab('create-trip');
      setOpenActivityModalForCity(null);
      return;
    }

    const firstStop = selectedTrip.stops[0];
    if (!firstStop) {
      showToast('Add a city stop to your trip in the Itinerary Builder first', 'warning');
      setActiveTab('itinerary-builder');
      setOpenActivityModalForCity(null);
      return;
    }

    addActivityToStop(selectedTrip.id, firstStop.id, {
      title: act.name,
      description: act.description,
      category: act.category,
      date: selectedTrip.startDate,
      startTime: '10:00',
      duration: act.duration,
      cost: act.cost,
      image: act.image,
    });

    refreshTrips();
    setAddedActivityIds([...addedActivityIds, act.id]);
    showToast(`Added "${act.name}" to ${selectedTrip.name}`, 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl p-6 sm:p-8 max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl space-y-6 relative overflow-hidden animate-slide-up">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <img
              src={openActivityModalForCity.image}
              alt={openActivityModalForCity.name}
              className="w-12 h-12 rounded-2xl object-cover"
            />
            <div>
              <h2 className="text-xl font-bold text-white">
                Activities in {openActivityModalForCity.name}
              </h2>
              <p className="text-xs text-slate-400">
                {openActivityModalForCity.country} • {cityActivities.length} Curated Experiences
              </p>
            </div>
          </div>
          <button
            onClick={() => setOpenActivityModalForCity(null)}
            className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-800/80"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-brand-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Activities List */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 no-scrollbar">
          {filteredActivities.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">
              No activities found in this category for {openActivityModalForCity.name}.
            </p>
          ) : (
            filteredActivities.map((act) => {
              const isAdded = addedActivityIds.includes(act.id);
              return (
                <div
                  key={act.id}
                  className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-slate-600 transition-all"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={act.image}
                      alt={act.name}
                      className="w-16 h-16 rounded-2xl object-cover shrink-0"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{act.name}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-brand-500/20 text-brand-300">
                          {act.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 line-clamp-2">{act.description}</p>
                      <div className="flex items-center gap-4 text-xs text-slate-400 pt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" /> {act.duration}
                        </span>
                        <span className="text-emerald-400 font-bold">${act.cost}</span>
                        <span className="text-amber-400 font-bold">★ {act.rating}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleAddActivityToCurrentTrip(act)}
                    disabled={isAdded}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 ${
                      isAdded
                        ? 'bg-emerald-600/30 text-emerald-400 border border-emerald-500/40'
                        : 'bg-brand-600 hover:bg-brand-500 text-white shadow-md'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-4 h-4" /> Added
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" /> Add to Trip
                      </>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
