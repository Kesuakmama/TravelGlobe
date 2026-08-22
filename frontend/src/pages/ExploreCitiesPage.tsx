import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { City, Trip } from '../types';
import { CityCard } from '../components/cities/CityCard';
import { CityDetailModal } from '../components/cities/CityDetailModal';
import { Input } from '../components/ui/Input';
import { useToast } from '../components/ui/Toast';
import { Search, Compass, Globe, Sparkles } from 'lucide-react';
import { Dialog } from '../components/ui/Dialog';
import { Button } from '../components/ui/Button';

export const ExploreCitiesPage: React.FC = () => {
  const { success, error } = useToast();

  const [cities, setCities] = useState<City[]>([]);
  const [savedCityIds, setSavedCityIds] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState('ALL');
  const [costFilter, setCostFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('popularity');
  const [loading, setLoading] = useState(true);
  const [selectedCity, setSelectedCity] = useState<City | null>(null);

  // Quick Add To Trip Modal State
  const [quickCity, setQuickCity] = useState<City | null>(null);
  const [userTrips, setUserTrips] = useState<Trip[]>([]);
  const [selectedTripId, setSelectedTripId] = useState('');
  const [quickStartDate, setQuickStartDate] = useState('');
  const [quickEndDate, setQuickEndDate] = useState('');
  const [addingToTrip, setAddingToTrip] = useState(false);

  useEffect(() => {
    loadCities();
    loadSavedCities();
  }, [search, regionFilter, costFilter, sortBy]);

  const loadCities = async () => {
    try {
      setLoading(true);
      const res = await api.getCities({
        search: search || undefined,
        region: regionFilter,
        costIndex: costFilter !== 'ALL' ? Number(costFilter) : undefined,
        sortBy,
      });
      setCities(res.cities || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadSavedCities = async () => {
    try {
      const res = await api.getSavedCities();
      const ids = new Set((res.savedCities || []).map((c: any) => c.id));
      setSavedCityIds(ids);
    } catch (err) {
      // ignore unauthenticated
    }
  };

  const handleToggleSave = async (cityId: string) => {
    try {
      const res = await api.toggleSaveCity(cityId);
      const newSet = new Set(savedCityIds);
      if (res.saved) {
        newSet.add(cityId);
        success('Saved to your bucket list!');
      } else {
        newSet.delete(cityId);
        success('Removed from bucket list');
      }
      setSavedCityIds(newSet);
    } catch (err: any) {
      error(err.message || 'Please sign in to save destinations');
    }
  };

  const handleOpenQuickAdd = async (city: City) => {
    setQuickCity(city);
    try {
      const res = await api.getTrips();
      setUserTrips(res.trips || []);
      if (res.trips && res.trips.length > 0) {
        setSelectedTripId(res.trips[0].id);
        setQuickStartDate(res.trips[0].startDate.split('T')[0]);
        setQuickEndDate(res.trips[0].endDate.split('T')[0]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleQuickAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickCity || !selectedTripId) return;

    try {
      setAddingToTrip(true);
      await api.addStop(selectedTripId, {
        cityId: quickCity.id,
        startDate: new Date(quickStartDate).toISOString(),
        endDate: new Date(quickEndDate).toISOString(),
      });
      success(`Added ${quickCity.name} to your trip!`);
      setQuickCity(null);
    } catch (err: any) {
      error(err.message || 'Failed to add stop to trip');
    } finally {
      setAddingToTrip(false);
    }
  };

  const regions = ['ALL', 'Europe', 'Asia', 'North America', 'South America', 'Africa', 'Oceania', 'Middle East'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Explore Global Destinations</h1>
        <p className="text-xs text-slate-500">
          Discover top cities worldwide with cost indexes, popularity ratings, and curated experiences.
        </p>
      </div>

      {/* Toolbar & Filters */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="w-full md:w-80">
            <Input
              placeholder="Search 20+ cities by name, country, or region..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-500">Cost:</span>
              <select
                value={costFilter}
                onChange={(e) => setCostFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm"
              >
                <option value="ALL">All Price Tiers</option>
                <option value="1">$ Budget-Friendly</option>
                <option value="2">$$ Moderate</option>
                <option value="3">$$$ Luxury</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-500">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm"
              >
                <option value="popularity">Most Popular</option>
                <option value="name">City Name</option>
                <option value="costAsc">Cost: Low to High</option>
                <option value="costDesc">Cost: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Region Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-slate-100 pb-1">
          {regions.map((reg) => (
            <button
              key={reg}
              onClick={() => setRegionFilter(reg)}
              className={`rounded-xl px-3 py-1 text-xs font-bold transition-all whitespace-nowrap ${
                regionFilter === reg
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {reg}
            </button>
          ))}
        </div>
      </div>

      {/* Cities Grid */}
      {cities.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {cities.map((city) => (
            <CityCard
              key={city.id}
              city={city}
              isSaved={savedCityIds.has(city.id)}
              onToggleSave={handleToggleSave}
              onExplore={(c) => setSelectedCity(c)}
              onQuickAddToTrip={handleOpenQuickAdd}
            />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center rounded-2xl bg-white border border-dashed border-slate-300">
          <Globe className="h-10 w-10 text-slate-400 mx-auto mb-2" />
          <h3 className="text-base font-bold text-slate-800">No destinations found</h3>
          <p className="text-xs text-slate-500 mt-1">Try resetting your search or region filters.</p>
        </div>
      )}

      {/* City Detail Modal */}
      <CityDetailModal
        city={selectedCity}
        isOpen={!!selectedCity}
        onClose={() => setSelectedCity(null)}
      />

      {/* Quick Add Stop to Trip Modal */}
      {quickCity && (
        <Dialog
          isOpen={!!quickCity}
          onClose={() => setQuickCity(null)}
          title={`Add ${quickCity.name} to Trip`}
          description="Choose which of your travel itineraries to add this city stop to."
          maxWidth="sm"
        >
          {userTrips.length > 0 ? (
            <form onSubmit={handleQuickAddSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Select Trip
                </label>
                <select
                  value={selectedTripId}
                  onChange={(e) => {
                    setSelectedTripId(e.target.value);
                    const t = userTrips.find((x) => x.id === e.target.value);
                    if (t) {
                      setQuickStartDate(t.startDate.split('T')[0]);
                      setQuickEndDate(t.endDate.split('T')[0]);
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

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Start Date"
                  type="date"
                  value={quickStartDate}
                  onChange={(e) => setQuickStartDate(e.target.value)}
                  required
                />
                <Input
                  label="End Date"
                  type="date"
                  value={quickEndDate}
                  onChange={(e) => setQuickEndDate(e.target.value)}
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <Button variant="outline" size="sm" type="button" onClick={() => setQuickCity(null)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" loading={addingToTrip}>
                  Add to Trip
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
