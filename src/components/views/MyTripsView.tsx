import React, { useState } from 'react';
import { useTripContext } from '../../context/TripContext';
import { useAuth } from '../../context/AuthContext';
import { deleteTrip, duplicateTrip } from '../../services/db';
import { TripStatus } from '../../types';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  Map,
  Plus,
  Search,
  Grid,
  List as ListIcon,
  Calendar,
  Eye,
  Edit,
  Copy,
  Trash2,
  Share2,
  CheckCircle2,
  MapPin,
  Sparkles,
} from 'lucide-react';

export const MyTripsView: React.FC = () => {
  const { user } = useAuth();
  const {
    trips,
    setActiveTab,
    setSelectedTripId,
    refreshTrips,
    showToast,
  } = useTripContext();

  const [filter, setFilter] = useState<TripStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const filteredTrips = trips.filter((t) => {
    const matchesFilter = filter === 'all' || t.status === filter;
    const matchesSearch =
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.description.toLowerCase().includes(search.toLowerCase()) ||
      t.stops.some((s) => s.cityName.toLowerCase().includes(search.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const handleDeleteConfirm = () => {
    if (deleteTargetId) {
      deleteTrip(deleteTargetId);
      refreshTrips();
      showToast('Trip deleted successfully', 'info');
      setDeleteTargetId(null);
    }
  };

  const handleDuplicate = (tripId: string) => {
    if (!user) return;
    const copy = duplicateTrip(tripId, user.id);
    refreshTrips();
    showToast(`Duplicated trip as "${copy.name}"`, 'success');
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Map className="w-8 h-8 text-brand-400" /> My Trips & Itineraries
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage, edit, duplicate, and share your multi-city journeys
          </p>
        </div>

        <button
          onClick={() => setActiveTab('create-trip')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-brand-600 to-sky-500 hover:from-brand-500 hover:to-sky-400 text-white font-bold text-xs shadow-lg shadow-brand-900/30 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Plan New Trip
        </button>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-3xl border border-slate-800">
        {/* Status Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 md:pb-0">
          {(['all', 'upcoming', 'completed', 'draft', 'shared'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all whitespace-nowrap ${
                filter === st
                  ? 'bg-brand-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Search & Layout View Toggle */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Filter trips..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="flex items-center rounded-xl bg-slate-800 p-1 border border-slate-700">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg text-slate-400 transition-colors ${
                viewMode === 'grid' ? 'bg-brand-600 text-white' : 'hover:text-slate-200'
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg text-slate-400 transition-colors ${
                viewMode === 'list' ? 'bg-brand-600 text-white' : 'hover:text-slate-200'
              }`}
            >
              <ListIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Trips Grid / List View */}
      {filteredTrips.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/40 rounded-3xl border border-slate-800/80 space-y-4">
          <Sparkles className="w-12 h-12 text-slate-500 mx-auto" />
          <h3 className="text-lg font-bold text-slate-200">No Trips Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            No matching itineraries for your search criteria. Create a new trip to start planning!
          </p>
          <button
            onClick={() => setActiveTab('create-trip')}
            className="px-5 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-xs"
          >
            Create Trip
          </button>
        </div>
      ) : (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
              : 'space-y-4'
          }
        >
          {filteredTrips.map((trip) => {
            const totalActs = trip.stops.reduce((acc, s) => acc + s.activities.length, 0);
            const citiesStr = trip.stops.map((s) => s.cityName).join(', ') || 'No cities selected';

            return (
              <div
                key={trip.id}
                className={`group rounded-3xl bg-slate-800/60 border border-slate-700/60 overflow-hidden shadow-xl hover:border-brand-500/50 transition-all duration-300 ${
                  viewMode === 'list' ? 'flex flex-col sm:flex-row items-center p-4 gap-4' : 'flex flex-col'
                }`}
              >
                {/* Image Header */}
                <div
                  className={`relative overflow-hidden ${
                    viewMode === 'list' ? 'w-full sm:w-48 h-36 rounded-2xl shrink-0' : 'h-48 w-full'
                  }`}
                >
                  <img
                    src={trip.coverImage}
                    alt={trip.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-md text-[10px] font-bold text-brand-300 uppercase">
                    {trip.status}
                  </span>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 space-y-4 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold text-sky-400 uppercase tracking-wider block">
                      {citiesStr}
                    </span>
                    <h3 className="text-lg font-bold text-white group-hover:text-brand-300 transition-colors">
                      {trip.name}
                    </h3>
                    <p className="text-xs text-slate-300 line-clamp-2">{trip.description}</p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-700/60 text-xs text-slate-400">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-brand-400" /> {trip.startDate} - {trip.endDate}
                      </span>
                      <span className="font-bold text-emerald-400">${trip.budget.toLocaleString()}</span>
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span>{trip.stops.length} Cities</span>
                      <span>{totalActs} Activities</span>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-700/60 gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setSelectedTripId(trip.id);
                          setActiveTab('itinerary-view');
                        }}
                        title="View Itinerary"
                        className="p-2 rounded-xl bg-slate-700/60 hover:bg-brand-600 text-slate-200 hover:text-white transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => {
                          setSelectedTripId(trip.id);
                          setActiveTab('itinerary-builder');
                        }}
                        title="Edit Itinerary Builder"
                        className="p-2 rounded-xl bg-slate-700/60 hover:bg-sky-600 text-slate-200 hover:text-white transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDuplicate(trip.id)}
                        title="Duplicate Trip"
                        className="p-2 rounded-xl bg-slate-700/60 hover:bg-amber-600 text-slate-200 hover:text-white transition-colors"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setSelectedTripId(trip.id);
                          setActiveTab('shared');
                        }}
                        title="Share Trip"
                        className="p-2 rounded-xl bg-slate-700/60 hover:bg-emerald-600 text-slate-200 hover:text-white transition-colors"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => setDeleteTargetId(trip.id)}
                        title="Delete Trip"
                        className="p-2 rounded-xl bg-slate-700/60 hover:bg-rose-600 text-slate-200 hover:text-white transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Modal */}
      <ConfirmModal
        isOpen={!!deleteTargetId}
        title="Delete Trip?"
        message="Are you sure you want to permanently remove this trip itinerary and all associated activity schedules?"
        confirmText="Delete Trip"
        isDanger={true}
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
