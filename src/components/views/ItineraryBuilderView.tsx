import React, { useState } from 'react';
import { useTripContext } from '../../context/TripContext';
import { useAuth } from '../../context/AuthContext';
import { MOCK_CITIES } from '../../services/mockData';
import {
  addStopToTrip,
  removeStopFromTrip,
  addActivityToStop,
  removeActivityFromStop,
  voteActivityInTrip,
  calculateTripHealth,
  getBudgetSummary,
} from '../../services/db';
import {
  MapPin,
  Calendar,
  Plus,
  Trash2,
  Clock,
  DollarSign,
  Check,
  Sparkles,
  ChevronDown,
  ChevronUp,
  ThumbsUp,
  ThumbsDown,
  Activity,
  Heart,
  TrendingUp,
} from 'lucide-react';

export const ItineraryBuilderView: React.FC = () => {
  const { user } = useAuth();
  const { selectedTrip, refreshTrips, showToast, setActiveTab } = useTripContext();

  const [addingStop, setAddingStop] = useState(false);
  const [selectedCityId, setSelectedCityId] = useState(MOCK_CITIES[0].id);
  const [stopStartDate, setStopStartDate] = useState('2026-09-10');
  const [stopEndDate, setStopEndDate] = useState('2026-09-13');

  const [activeStopIdForActivity, setActiveStopIdForActivity] = useState<string | null>(null);
  const [newActTitle, setNewActTitle] = useState('');
  const [newActTime, setNewActTime] = useState('09:00');
  const [newActDuration, setNewActDuration] = useState('2 hours');
  const [newActCost, setNewActCost] = useState(25);
  const [newActCategory, setNewActCategory] = useState<'Sightseeing' | 'Food' | 'Culture' | 'Adventure'>('Sightseeing');

  if (!selectedTrip) {
    return (
      <div className="text-center py-20 bg-slate-900/40 rounded-3xl border border-slate-800 space-y-4">
        <MapPin className="w-12 h-12 text-slate-500 mx-auto" />
        <h3 className="text-lg font-bold text-slate-200">No Trip Selected for Smart Builder</h3>
        <p className="text-xs text-slate-400">Choose a trip from My Trips to launch the 3-Column Smart Builder.</p>
        <button
          onClick={() => setActiveTab('my-trips')}
          className="px-5 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-xs"
        >
          Go to My Trips
        </button>
      </div>
    );
  }

  const healthScore = calculateTripHealth(selectedTrip);
  const budgetSummary = getBudgetSummary(selectedTrip);

  const handleAddCityStop = () => {
    try {
      addStopToTrip(selectedTrip.id, selectedCityId, stopStartDate, stopEndDate);
      refreshTrips();
      setAddingStop(false);
      showToast('City stop added to itinerary', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to add city stop', 'error');
    }
  };

  const handleRemoveCityStop = (stopId: string) => {
    removeStopFromTrip(selectedTrip.id, stopId);
    refreshTrips();
    showToast('City stop removed', 'info');
  };

  const handleCreateCustomActivity = () => {
    if (!activeStopIdForActivity || !newActTitle) return;

    addActivityToStop(selectedTrip.id, activeStopIdForActivity, {
      title: newActTitle,
      category: newActCategory,
      date: selectedTrip.startDate,
      startTime: newActTime,
      duration: newActDuration,
      cost: Number(newActCost),
      image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=400&q=80',
    });

    refreshTrips();
    setActiveStopIdForActivity(null);
    setNewActTitle('');
    showToast('Activity added to schedule', 'success');
  };

  const handleRemoveActivity = (stopId: string, actId: string) => {
    removeActivityFromStop(selectedTrip.id, stopId, actId);
    refreshTrips();
    showToast('Activity removed', 'info');
  };

  const handleVote = (stopId: string, actId: string, vote: 'up' | 'down') => {
    if (!user) return;
    voteActivityInTrip(selectedTrip.id, stopId, actId, user.id, vote);
    refreshTrips();
    showToast(`Voted ${vote === 'up' ? 'thumbs up' : 'thumbs down'} on activity`, 'info');
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-16">
      {/* Builder Top Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 p-6 rounded-3xl border border-slate-800">
        <div>
          <span className="text-[11px] font-bold text-brand-400 uppercase tracking-wider">
            Signature Smart Trip Builder (3-Column Architecture)
          </span>
          <h1 className="text-2xl font-extrabold text-white">{selectedTrip.name}</h1>
          <p className="text-xs text-slate-400 flex items-center gap-2 mt-1">
            <Calendar className="w-3.5 h-3.5 text-sky-400" />
            {selectedTrip.startDate} — {selectedTrip.endDate} • {selectedTrip.stops.length} Cities
          </p>
        </div>

        <button
          onClick={() => setActiveTab('itinerary-view')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md"
        >
          <Check className="w-4 h-4" /> Save & Preview Itinerary
        </button>
      </div>

      {/* 3-COLUMN SMART BUILDER LAYOUT (Requirement 15) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* COLUMN 1: JOURNEY ROUTE (3 Cols) */}
        <div className="lg:col-span-3 space-y-4 p-5 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
              <MapPin className="w-4 h-4 text-brand-400" /> Journey Route
            </h3>
            <button
              onClick={() => setAddingStop(!addingStop)}
              className="p-1 rounded-lg text-brand-400 hover:text-white bg-brand-600/20"
              title="Add City Stop"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Add Stop Form */}
          {addingStop && (
            <div className="p-3 rounded-2xl bg-slate-800 border border-brand-500/40 space-y-2 animate-slide-up text-xs">
              <label className="block text-[10px] font-bold text-slate-400 uppercase">Select City</label>
              <select
                value={selectedCityId}
                onChange={(e) => setSelectedCityId(e.target.value)}
                className="w-full p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-xs"
              >
                {MOCK_CITIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}, {c.country}</option>
                ))}
              </select>
              <button
                onClick={handleAddCityStop}
                className="w-full py-1.5 rounded-xl bg-brand-600 text-white font-bold text-xs"
              >
                Confirm Add Stop
              </button>
            </div>
          )}

          {/* Cities Flow List */}
          <div className="space-y-3">
            {selectedTrip.stops.map((stop, idx) => (
              <div
                key={stop.id}
                className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between text-xs hover:border-slate-600 transition-all"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-brand-600 text-white font-bold text-[10px] flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <div>
                    <h4 className="font-bold text-slate-100">{stop.cityName}</h4>
                    <span className="text-[10px] text-slate-400">{stop.country}</span>
                  </div>
                </div>
                <button
                  onClick={() => handleRemoveCityStop(stop.id)}
                  className="text-slate-400 hover:text-rose-400 p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* COLUMN 2: DAILY ITINERARY SCHEDULER (6 Cols) */}
        <div className="lg:col-span-6 space-y-6">
          {selectedTrip.stops.map((stop, sIdx) => (
            <div key={stop.id} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <img src={stop.cityImage} alt={stop.cityName} className="w-10 h-10 rounded-xl object-cover" />
                  <div>
                    <h3 className="text-base font-bold text-white">
                      Day {sIdx * 3 + 1} - {stop.cityName}, {stop.country}
                    </h3>
                    <p className="text-[11px] text-slate-400">{stop.startDate} to {stop.endDate}</p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveStopIdForActivity(stop.id)}
                  className="px-3 py-1.5 rounded-xl bg-brand-600/20 hover:bg-brand-600 border border-brand-500/40 text-brand-300 hover:text-white text-xs font-bold transition-all flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Activity
                </button>
              </div>

              {/* Activity Cards */}
              <div className="space-y-3">
                {stop.activities.map((act) => {
                  const upvotes = Object.values(act.votes || {}).filter((v) => v === 'up').length;
                  return (
                    <div
                      key={act.id}
                      className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 hover:border-slate-600 transition-all text-xs flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-sky-400 bg-slate-900 py-1 px-2 rounded-lg text-xs">
                          {act.startTime}
                        </span>
                        <div>
                          <h4 className="font-bold text-slate-100 text-sm">{act.title}</h4>
                          <span className="text-[11px] text-slate-400">{act.category} • {act.duration} • <strong className="text-emerald-400">${act.cost}</strong></span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Collaboration Activity Voting (Requirement 26) */}
                        <button
                          onClick={() => handleVote(stop.id, act.id, 'up')}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-700/60 hover:bg-emerald-600/30 text-slate-300 hover:text-emerald-400 transition-colors"
                        >
                          <ThumbsUp className="w-3 h-3" />
                          <span className="text-[10px] font-bold">{upvotes}</span>
                        </button>
                        <button
                          onClick={() => handleRemoveActivity(stop.id, act.id)}
                          className="text-slate-400 hover:text-rose-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Custom Activity Form */}
              {activeStopIdForActivity === stop.id && (
                <div className="p-4 rounded-2xl bg-slate-800 border border-brand-500/40 space-y-3 animate-slide-up text-xs">
                  <h4 className="font-bold text-white">Add New Activity to {stop.cityName}</h4>
                  <input
                    type="text"
                    placeholder="Activity Name (e.g. Visit Louvre Museum)"
                    value={newActTitle}
                    onChange={(e) => setNewActTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Start Time (09:00)"
                      value={newActTime}
                      onChange={(e) => setNewActTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-xs"
                    />
                    <input
                      type="number"
                      placeholder="Cost ($)"
                      value={newActCost}
                      onChange={(e) => setNewActCost(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-xs"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      onClick={() => setActiveStopIdForActivity(null)}
                      className="px-3 py-1.5 text-slate-400 text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleCreateCustomActivity}
                      className="px-4 py-1.5 bg-brand-600 text-white rounded-xl font-bold text-xs"
                    >
                      Save Activity
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* COLUMN 3: JOURNEY INSIGHTS & TRIP HEALTH SCORE (3 Cols) (Requirements 15 & 19) */}
        <div className="lg:col-span-3 space-y-6">
          {/* Trip Health Score Widget */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-emerald-400" /> Trip Health Score
              </h3>
              <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300">
                {healthScore.score} / 100
              </span>
            </div>

            {/* Health Meter Bar */}
            <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 via-sky-400 to-amber-400 rounded-full transition-all duration-500"
                style={{ width: `${healthScore.score}%` }}
              />
            </div>

            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex justify-between border-b border-slate-800 pb-1">
                <span>Budget Status:</span>
                <span className="font-bold text-emerald-400">{healthScore.budgetStatus}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-1">
                <span>Daily Schedule:</span>
                <span className="font-bold text-sky-300">{healthScore.scheduleBalance}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-1">
                <span>Rest Time Windows:</span>
                <span className="font-bold text-amber-300">{healthScore.restTimeHours} hours/day</span>
              </div>
            </div>

            {healthScore.explanations.length > 0 && (
              <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 text-[11px] text-slate-300 leading-relaxed">
                💡 {healthScore.explanations[0]}
              </div>
            )}
          </div>

          {/* Budget Health Insight */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3 shadow-xl text-xs">
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-brand-400" /> Budget Insights
            </h3>

            <div className="space-y-1">
              <div className="flex justify-between text-slate-400">
                <span>Spent / Planned:</span>
                <span className="font-bold text-white">${budgetSummary.totalSpent} / ${budgetSummary.totalPlannedBudget}</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-brand-500 h-full rounded-full"
                  style={{ width: `${Math.min(100, Math.round((budgetSummary.totalSpent / budgetSummary.totalPlannedBudget) * 100))}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
