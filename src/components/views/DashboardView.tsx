import React from 'react';
import { useTripContext } from '../../context/TripContext';
import { useAuth } from '../../context/AuthContext';
import { MOCK_CITIES } from '../../services/mockData';
import { getBudgetSummary } from '../../services/db';
import {
  Plus,
  Compass,
  Calendar,
  Sparkles,
  TrendingUp,
  MapPin,
  Clock,
  DollarSign,
  ArrowRight,
  Wallet,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';

export const DashboardView: React.FC = () => {
  const { user } = useAuth();
  const { trips, setActiveTab, setSelectedTripId, setOpenActivityModalForCity } = useTripContext();

  const upcomingTrips = trips.filter((t) => t.status === 'upcoming');
  const primaryTrip = upcomingTrips[0] || trips[0];
  const budgetInfo = primaryTrip ? getBudgetSummary(primaryTrip) : null;

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-navy-950 via-slate-900 to-brand-950 border border-slate-800/80 p-6 sm:p-8 shadow-2xl">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-semibold">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Smart Travel Intelligence</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
            Welcome back, {user ? user.name.split(' ')[0] : 'Traveler'} 👋
          </h1>
          <p className="text-sm sm:text-base text-slate-300 font-normal leading-relaxed">
            Ready for your next adventure? Organize itineraries, balance daily budgets, and visualize trip timelines effortlessly.
          </p>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => setActiveTab('create-trip')}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-brand-600 to-sky-500 hover:from-brand-500 hover:to-sky-400 text-white font-bold text-sm shadow-xl shadow-brand-900/40 transition-all hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4" />
              <span>Plan New Trip</span>
            </button>
            <button
              onClick={() => setActiveTab('explore')}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200 font-bold text-sm backdrop-blur-md transition-all hover:scale-[1.02]"
            >
              <Compass className="w-4 h-4 text-sky-400" />
              <span>Explore Destinations</span>
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200 font-bold text-sm backdrop-blur-md transition-all hover:scale-[1.02]"
            >
              <Calendar className="w-4 h-4 text-amber-400" />
              <span>View Calendar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Budget Summary Widget (Requirement 6) */}
      {budgetInfo && primaryTrip && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-5 rounded-3xl bg-slate-800/60 border border-slate-700/60 backdrop-blur-xl space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
              <span>Total Planned Budget</span>
              <Wallet className="w-4 h-4 text-brand-400" />
            </div>
            <p className="text-2xl font-extrabold text-white">
              ${budgetInfo.totalPlannedBudget.toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-400">Target for {primaryTrip.name}</p>
          </div>

          <div className="p-5 rounded-3xl bg-slate-800/60 border border-slate-700/60 backdrop-blur-xl space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
              <span>Spent / Estimated</span>
              <DollarSign className="w-4 h-4 text-sky-400" />
            </div>
            <p className="text-2xl font-extrabold text-sky-300">
              ${budgetInfo.totalSpent.toLocaleString()}
            </p>
            <div className="w-full bg-slate-700/60 h-2 rounded-full overflow-hidden">
              <div
                className="bg-brand-500 h-full rounded-full transition-all"
                style={{
                  width: `${Math.min(100, Math.round((budgetInfo.totalSpent / budgetInfo.totalPlannedBudget) * 100))}%`,
                }}
              />
            </div>
          </div>

          <div className="p-5 rounded-3xl bg-slate-800/60 border border-slate-700/60 backdrop-blur-xl space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
              <span>Remaining Budget</span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <p className={`text-2xl font-extrabold ${budgetInfo.remainingBudget >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              ${budgetInfo.remainingBudget.toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-400">
              {budgetInfo.remainingBudget >= 0 ? 'Within budget limit' : 'Over budget warning'}
            </p>
          </div>

          <div className="p-5 rounded-3xl bg-slate-800/60 border border-slate-700/60 backdrop-blur-xl space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
              <span>Average Daily Cost</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-extrabold text-amber-300">
              ${budgetInfo.avgDailyCost}/day
            </p>
            <button
              onClick={() => {
                setSelectedTripId(primaryTrip.id);
                setActiveTab('budget');
              }}
              className="text-[11px] font-bold text-brand-400 hover:underline inline-flex items-center gap-1"
            >
              Full Breakdown <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Upcoming Trips Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Upcoming Trips</h2>
            <p className="text-xs text-slate-400">Your planned itineraries & journeys</p>
          </div>
          <button
            onClick={() => setActiveTab('my-trips')}
            className="text-xs font-bold text-brand-400 hover:text-brand-300 flex items-center gap-1"
          >
            View All ({trips.length}) <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.slice(0, 3).map((trip) => {
            const totalActivities = trip.stops.reduce(
              (acc, s) => acc + s.activities.length,
              0
            );
            const cityNames = trip.stops.map((s) => s.cityName).join(' • ') || 'Multi-city';

            return (
              <div
                key={trip.id}
                onClick={() => {
                  setSelectedTripId(trip.id);
                  setActiveTab('itinerary-view');
                }}
                className="group cursor-pointer rounded-3xl bg-slate-800/60 border border-slate-700/60 overflow-hidden shadow-lg hover:shadow-2xl hover:border-brand-500/50 transition-all duration-300 hover:-translate-y-1 flex flex-col"
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={trip.coverImage}
                    alt={trip.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/30 to-transparent" />

                  <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-md border border-slate-700/60 text-xs font-bold text-brand-300 capitalize">
                    {trip.status}
                  </span>

                  <div className="absolute bottom-3 left-4 right-4">
                    <span className="text-[11px] font-bold text-sky-400 uppercase tracking-wider block">
                      {cityNames}
                    </span>
                    <h3 className="text-lg font-bold text-white group-hover:text-brand-300 transition-colors line-clamp-1">
                      {trip.name}
                    </h3>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                    {trip.description}
                  </p>

                  <div className="space-y-2 pt-2 border-t border-slate-700/60 text-xs text-slate-400">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-brand-400" />
                        {trip.startDate} - {trip.endDate}
                      </span>
                      <span className="font-semibold text-slate-200">{trip.stops.length} Cities</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        {totalActivities} Activities
                      </span>
                      <span className="font-bold text-emerald-400">${trip.budget.toLocaleString()} Est.</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recommended Destinations Section (Requirement 6) */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Recommended Destinations</h2>
            <p className="text-xs text-slate-400">Popular handpicked cities for your next itinerary</p>
          </div>
          <button
            onClick={() => setActiveTab('explore')}
            className="text-xs font-bold text-brand-400 hover:text-brand-300 flex items-center gap-1"
          >
            Explore All Cities <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {MOCK_CITIES.slice(0, 4).map((city) => (
            <div
              key={city.id}
              className="group rounded-3xl bg-slate-800/60 border border-slate-700/60 overflow-hidden shadow-lg hover:border-sky-500/50 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
            >
              <div className="relative h-40 overflow-hidden">
                <img
                  src={city.image}
                  alt={city.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />

                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-md text-[11px] font-bold text-amber-400">
                  Cost Index: {city.costIndex}
                </div>

                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-brand-600/90 text-[11px] font-bold text-white">
                  ★ {(city.popularity / 20).toFixed(1)}
                </div>

                <div className="absolute bottom-3 left-3">
                  <h3 className="text-lg font-extrabold text-white leading-none">{city.name}</h3>
                  <p className="text-xs text-slate-300 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-sky-400" /> {city.country}
                  </p>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                  {city.description}
                </p>

                <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-700/60">
                  <span>~${city.costPerDay}/day</span>
                  <button
                    onClick={() => setOpenActivityModalForCity(city)}
                    className="px-3 py-1.5 rounded-xl bg-brand-600/20 hover:bg-brand-600 border border-brand-500/40 text-brand-300 hover:text-white text-xs font-semibold transition-all"
                  >
                    Explore
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
