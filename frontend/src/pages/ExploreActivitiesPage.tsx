import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Activity, Trip } from '../types';
import { ActivityCard } from '../components/activities/ActivityCard';
import { Input } from '../components/ui/Input';
import { useToast } from '../components/ui/Toast';
import { Search, Sparkles, SlidersHorizontal } from 'lucide-react';
import { Dialog } from '../components/ui/Dialog';
import { Button } from '../components/ui/Button';

export const ExploreActivitiesPage: React.FC = () => {
  const { success, error } = useToast();

  const [activities, setActivities] = useState<Activity[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [maxCost, setMaxCost] = useState<number>(200);
  const [loading, setLoading] = useState(true);

  // Add To Trip State
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [userTrips, setUserTrips] = useState<Trip[]>([]);
  const [selectedTripId, setSelectedTripId] = useState('');
  const [selectedStopId, setSelectedStopId] = useState('');
  const [actDate, setActDate] = useState(new Date().toISOString().split('T')[0]);
  const [actTime, setActTime] = useState('10:00');
  const [addingToItinerary, setAddingToItinerary] = useState(false);

  useEffect(() => {
    loadActivities();
  }, [search, categoryFilter, maxCost]);

  const loadActivities = async () => {
    try {
      setLoading(true);
      const res = await api.getActivities({
        search: search || undefined,
        category: categoryFilter,
        maxCost: maxCost < 200 ? maxCost : undefined,
      });
      setActivities(res.activities || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = async (act: Activity) => {
    setSelectedActivity(act);
    try {
      const res = await api.getTrips();
      setUserTrips(res.trips || []);
      if (res.trips && res.trips.length > 0) {
        const firstTrip = res.trips[0];
        setSelectedTripId(firstTrip.id);
        if (firstTrip.stops && firstTrip.stops.length > 0) {
          setSelectedStopId(firstTrip.stops[0].id);
          setActDate(firstTrip.stops[0].startDate.split('T')[0]);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedActivity || !selectedStopId) return;

    try {
      setAddingToItinerary(true);
      await api.addActivityToStop(selectedStopId, {
        activityId: selectedActivity.id,
        date: new Date(actDate).toISOString(),
        startTime: actTime,
        customCost: selectedActivity.estimatedCost,
      });
      success(`Added ${selectedActivity.name} to itinerary!`);
      setSelectedActivity(null);
    } catch (err: any) {
      error(err.message || 'Failed to add activity to trip');
    } finally {
      setAddingToItinerary(false);
    }
  };

  const categories = ['ALL', 'Sightseeing', 'Food', 'Adventure', 'Culture', 'Nature', 'Entertainment', 'Shopping'];

  const currentTrip = userTrips.find((t) => t.id === selectedTripId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Explore Activities & Experiences</h1>
        <p className="text-xs text-slate-500">
          Discover handpicked sights, guided food tours, outdoor adventures, and cultural landmarks.
        </p>
      </div>

      {/* Filters */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="w-full md:w-80">
            <Input
              placeholder="Search activities, dining, museums..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">
              Max Cost: ${maxCost}
            </span>
            <input
              type="range"
              min="20"
              max="200"
              step="10"
              value={maxCost}
              onChange={(e) => setMaxCost(Number(e.target.value))}
              className="accent-emerald-600 cursor-pointer w-32"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-slate-100 pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-xl px-3 py-1 text-xs font-bold transition-all whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Activity Grid */}
      {activities.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {activities.map((act) => (
            <ActivityCard
              key={act.id}
              activity={act}
              onAddToTrip={handleOpenAddModal}
            />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center rounded-2xl bg-white border border-dashed border-slate-300">
          <Sparkles className="h-10 w-10 text-slate-400 mx-auto mb-2" />
          <h3 className="text-base font-bold text-slate-800">No activities found</h3>
          <p className="text-xs text-slate-500 mt-1">Try broadening your search or price range.</p>
        </div>
      )}

      {/* Add To Itinerary Modal */}
      {selectedActivity && (
        <Dialog
          isOpen={!!selectedActivity}
          onClose={() => setSelectedActivity(null)}
          title={`Add "${selectedActivity.name}" to Itinerary`}
          description="Select which trip and stop to schedule this activity under."
          maxWidth="md"
        >
          {userTrips.length > 0 ? (
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Select Trip
                </label>
                <select
                  value={selectedTripId}
                  onChange={(e) => {
                    setSelectedTripId(e.target.value);
                    const t = userTrips.find((x) => x.id === e.target.value);
                    if (t && t.stops && t.stops.length > 0) {
                      setSelectedStopId(t.stops[0].id);
                      setActDate(t.stops[0].startDate.split('T')[0]);
                    }
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none"
                >
                  {userTrips.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              {currentTrip?.stops && currentTrip.stops.length > 0 ? (
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Select Destination Stop
                  </label>
                  <select
                    value={selectedStopId}
                    onChange={(e) => {
                      setSelectedStopId(e.target.value);
                      const s = currentTrip.stops.find((x) => x.id === e.target.value);
                      if (s) setActDate(s.startDate.split('T')[0]);
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none"
                  >
                    {currentTrip.stops.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.city.name} ({s.city.country})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <p className="text-xs text-rose-600">
                  Selected trip has no destination stops yet. Please add a city stop to the trip first.
                </p>
              )}

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Date"
                  type="date"
                  value={actDate}
                  onChange={(e) => setActDate(e.target.value)}
                  required
                />
                <Input
                  label="Start Time"
                  type="time"
                  value={actTime}
                  onChange={(e) => setActTime(e.target.value)}
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <Button variant="outline" size="sm" type="button" onClick={() => setSelectedActivity(null)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  loading={addingToItinerary}
                  disabled={!selectedStopId}
                >
                  Confirm & Schedule
                </Button>
              </div>
            </form>
          ) : (
            <div className="text-center py-4 space-y-3">
              <p className="text-xs text-slate-600">You don't have any active trips yet.</p>
              <Button size="sm" variant="primary" onClick={() => (window.location.href = '/trips/create')}>
                Create New Trip First
              </Button>
            </div>
          )}
        </Dialog>
      )}
    </div>
  );
};
