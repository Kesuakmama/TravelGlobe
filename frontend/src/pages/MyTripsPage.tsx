import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Trip } from '../types';
import { TripCard } from '../components/trips/TripCard';
import { DeleteTripDialog } from '../components/trips/DeleteTripDialog';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useToast } from '../components/ui/Toast';
import { Plus, Search, Filter, Compass } from 'lucide-react';

export const MyTripsPage: React.FC = () => {
  const navigate = useNavigate();
  const { success, error } = useToast();

  const [trips, setTrips] = useState<Trip[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('startDate');
  const [loading, setLoading] = useState(true);
  const [tripToDelete, setTripToDelete] = useState<Trip | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    loadTrips();
  }, [search, statusFilter, sortBy]);

  const loadTrips = async () => {
    try {
      setLoading(true);
      const res = await api.getTrips({
        search: search || undefined,
        status: statusFilter,
        sortBy,
      });
      setTrips(res.trips || []);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!tripToDelete) return;
    try {
      setIsDeleting(true);
      await api.deleteTrip(tripToDelete.id);
      success('Trip deleted successfully');
      setTripToDelete(null);
      loadTrips();
    } catch (err: any) {
      error(err.message || 'Failed to delete trip');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCloneTrip = async (tripId: string) => {
    try {
      const res = await api.cloneTrip(tripId);
      success('Trip duplicated successfully!');
      navigate(`/trips/${res.tripId}`);
    } catch (err: any) {
      error(err.message || 'Failed to clone trip');
    }
  };

  const statuses = ['ALL', 'Upcoming', 'Active', 'Completed', 'Draft'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Trips</h1>
          <p className="text-xs text-slate-500">
            Manage your past, current, and upcoming travel itineraries.
          </p>
        </div>
        <Button variant="primary" onClick={() => navigate('/trips/create')}>
          <Plus className="h-4 w-4" />
          Plan New Trip
        </Button>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full md:w-80">
          <Input
            placeholder="Search trips, cities, countries..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0">
          {statuses.map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                statusFilter === st
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Sorting Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm focus:outline-none focus:border-emerald-500"
          >
            <option value="startDate">Start Date</option>
            <option value="name">Trip Name</option>
            <option value="budget">Budget</option>
          </select>
        </div>
      </div>

      {/* Trips Grid */}
      {trips.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.map((trip) => (
            <TripCard
              key={trip.id}
              trip={trip}
              onDelete={(t) => setTripToDelete(t)}
              onClone={handleCloneTrip}
            />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center rounded-2xl bg-white border border-dashed border-slate-300">
          <Compass className="h-12 w-12 text-slate-400 mx-auto mb-2" />
          <h3 className="text-base font-bold text-slate-800">No trips match your filters</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
            Try adjusting your search criteria or create a new trip itinerary now.
          </p>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/trips/create')}
            className="mt-4"
          >
            <Plus className="h-4 w-4" />
            Plan New Trip
          </Button>
        </div>
      )}

      {/* Delete Modal */}
      <DeleteTripDialog
        trip={tripToDelete}
        isOpen={!!tripToDelete}
        onClose={() => setTripToDelete(null)}
        onConfirm={handleDeleteConfirm}
        loading={isDeleting}
      />
    </div>
  );
};
