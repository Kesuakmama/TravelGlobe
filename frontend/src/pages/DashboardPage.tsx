import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Trip, City, DashboardAnalytics } from '../types';
import { TripCard } from '../components/trips/TripCard';
import { CityCard } from '../components/cities/CityCard';
import { CityDetailModal } from '../components/cities/CityDetailModal';
import { Button } from '../components/ui/Button';
import { formatCurrency } from '../lib/utils';
import {
  Plus,
  Plane,
  Compass,
  MapPin,
  Calendar,
  Sparkles,
  TrendingUp,
  ArrowRight,
  Globe2,
  DollarSign,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [trips, setTrips] = useState<Trip[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [tripsRes, citiesRes, analyticsRes] = await Promise.all([
        api.getTrips(),
        api.getCities({ sortBy: 'popularity' }),
        api.getDashboardAnalytics(),
      ]);

      setTrips(tripsRes.trips || []);
      setCities(citiesRes.cities?.slice(0, 4) || []);
      setAnalytics(analyticsRes.analytics || null);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const upcomingTrips = trips.filter((t) => t.status === 'Upcoming' || t.status === 'Active');

  return (
    <div className="space-y-8">
      {/* Welcome Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-teal-950 to-emerald-950 p-6 sm:p-10 text-white shadow-xl">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 backdrop-blur-md border border-emerald-500/30">
            <Sparkles className="h-3.5 w-3.5" />
            GlobeTrotter — Dream. Plan. Explore.
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Welcome back, {user?.name?.split(' ')[0] || 'Traveler'}! ✈️
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            You have <span className="font-bold text-emerald-400">{upcomingTrips.length} upcoming {upcomingTrips.length === 1 ? 'trip' : 'trips'}</span> planned. Ready to organize your next worldwide adventure?
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              variant="primary"
              onClick={() => navigate('/trips/create')}
              className="shadow-lg shadow-emerald-600/30 text-sm"
            >
              <Plus className="h-4 w-4" />
              Plan New Trip
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/explore/cities')}
              className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-sm"
            >
              <Compass className="h-4 w-4" />
              Explore Destinations
            </Button>
          </div>
        </div>

        {/* Ambient background decoration */}
        <div className="absolute -right-12 -bottom-12 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute right-12 top-4 opacity-10 hidden lg:block pointer-events-none">
          <Globe2 className="h-72 w-72 text-white" />
        </div>
      </div>

      {/* Travel Analytics Stats */}
      {analytics && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Trips</span>
              <Plane className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-black text-slate-900 mt-2">{analytics.totalTrips}</p>
            <p className="text-xs text-slate-500 mt-0.5">{analytics.upcomingTrips} upcoming</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Cities Visited</span>
              <MapPin className="h-4 w-4 text-blue-600" />
            </div>
            <p className="text-2xl font-black text-slate-900 mt-2">{analytics.citiesVisited}</p>
            <p className="text-xs text-slate-500 mt-0.5">Top: {analytics.mostVisitedRegion}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Est. Spending</span>
              <DollarSign className="h-4 w-4 text-amber-600" />
            </div>
            <p className="text-2xl font-black text-slate-900 mt-2">{formatCurrency(analytics.totalEstimatedSpending)}</p>
            <p className="text-xs text-slate-500 mt-0.5">Across planned trips</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Avg Duration</span>
              <Calendar className="h-4 w-4 text-purple-600" />
            </div>
            <p className="text-2xl font-black text-slate-900 mt-2">{analytics.avgDuration} Days</p>
            <p className="text-xs text-slate-500 mt-0.5">Per travel itinerary</p>
          </div>
        </div>
      )}

      {/* Upcoming Trips Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Your Upcoming Trips</h2>
            <p className="text-xs text-slate-500">Active and upcoming itineraries awaiting exploration.</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/trips')} className="text-xs font-bold gap-1 text-emerald-700">
            View All Trips <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>

        {trips.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trips.slice(0, 3).map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        ) : (
          <div className="py-12 text-center rounded-2xl bg-white border border-dashed border-slate-300">
            <Compass className="h-10 w-10 text-slate-400 mx-auto mb-2" />
            <h3 className="text-base font-bold text-slate-800">No Trips Created Yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              Start planning your first dream getaway with multi-city stops, activities, and budget tracking!
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/trips/create')}
              className="mt-4"
            >
              <Plus className="h-4 w-4" />
              Plan Your First Trip
            </Button>
          </div>
        )}
      </div>

      {/* Recommended Destinations Carousel / Grid */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Top Recommended Destinations</h2>
            <p className="text-xs text-slate-500">Hand-picked popular cities around the world.</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/explore/cities')} className="text-xs font-bold gap-1 text-emerald-700">
            Explore All Cities <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {cities.map((city) => (
            <CityCard
              key={city.id}
              city={city}
              onExplore={(c) => setSelectedCity(c)}
            />
          ))}
        </div>
      </div>

      {/* City Detail Modal */}
      <CityDetailModal
        city={selectedCity}
        isOpen={!!selectedCity}
        onClose={() => setSelectedCity(null)}
      />
    </div>
  );
};
