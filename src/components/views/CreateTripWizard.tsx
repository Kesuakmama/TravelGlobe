import React, { useState } from 'react';
import { useTripContext } from '../../context/TripContext';
import { useAuth } from '../../context/AuthContext';
import { MOCK_CITIES, MOCK_ACTIVITIES } from '../../services/mockData';
import { createTrip } from '../../services/db';
import { City, Activity, TripStop } from '../../types';
import confetti from 'canvas-confetti';
import {
  Calendar,
  MapPin,
  Check,
  ChevronRight,
  ChevronLeft,
  DollarSign,
  Sparkles,
  Plus,
  Trash2,
  Clock,
  Layers,
} from 'lucide-react';

export const CreateTripWizard: React.FC = () => {
  const { user } = useAuth();
  const { setActiveTab, setSelectedTripId, refreshTrips, showToast } = useTripContext();

  const [step, setStep] = useState(1);

  // Step 1 State
  const [name, setName] = useState('Autumn Explorer');
  const [description, setDescription] = useState('An unforgettable journey exploring iconic sights, culture, and cuisine.');
  const [startDate, setStartDate] = useState('2026-10-01');
  const [endDate, setEndDate] = useState('2026-10-10');
  const [coverImage, setCoverImage] = useState('https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80');

  // Step 2 State
  const [selectedCities, setSelectedCities] = useState<City[]>([MOCK_CITIES[0], MOCK_CITIES[1]]);

  // Step 3 State
  const [selectedActivities, setSelectedActivities] = useState<Activity[]>([
    MOCK_ACTIVITIES[0],
    MOCK_ACTIVITIES[1],
    MOCK_ACTIVITIES[4],
  ]);

  // Step 4 State
  const [budget, setBudget] = useState(2500);

  const presetCovers = [
    'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80',
  ];

  const handleToggleCity = (city: City) => {
    if (selectedCities.some((c) => c.id === city.id)) {
      setSelectedCities(selectedCities.filter((c) => c.id !== city.id));
    } else {
      setSelectedCities([...selectedCities, city]);
    }
  };

  const handleToggleActivity = (activity: Activity) => {
    if (selectedActivities.some((a) => a.id === activity.id)) {
      setSelectedActivities(selectedActivities.filter((a) => a.id !== activity.id));
    } else {
      setSelectedActivities([...selectedActivities, activity]);
    }
  };

  const handleCreateTrip = () => {
    if (!user) {
      showToast('Please log in to save your trip', 'warning');
      return;
    }

    const stops: TripStop[] = selectedCities.map((city, idx) => {
      const cityActs = selectedActivities.filter((a) => a.cityId === city.id);
      return {
        id: `stop-${Date.now()}-${idx}`,
        tripId: '',
        cityId: city.id,
        cityName: city.name,
        country: city.country,
        cityImage: city.image,
        startDate,
        endDate,
        order: idx + 1,
        activities: cityActs.map((act, actIdx) => ({
          id: `tact-${Date.now()}-${actIdx}`,
          tripStopId: '',
          activityId: act.id,
          title: act.name,
          category: act.category,
          date: startDate,
          startTime: `${9 + actIdx * 3}:00`,
          duration: act.duration,
          cost: act.cost,
          image: act.image,
          order: actIdx + 1,
        })),
      };
    });

    const newTrip = createTrip({
      userId: user.id,
      name,
      description,
      startDate,
      endDate,
      coverImage,
      budget: Number(budget),
      spentBudget: 0,
      status: 'upcoming',
      isPublic: true,
      stops,
      expenses: [],
    });

    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {}

    refreshTrips();
    setSelectedTripId(newTrip.id);
    showToast(`Trip "${name}" created successfully!`, 'success');
    setActiveTab('itinerary-view');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn pb-16">
      {/* Wizard Header & Progress Bar */}
      <div className="space-y-4 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-semibold">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>Interactive Trip Creator</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Plan Your Next Adventure
        </h1>
        <p className="text-xs text-slate-400 max-w-lg mx-auto">
          Complete the 5 simple steps to build your custom multi-city itinerary.
        </p>

        {/* 5 Step Indicator */}
        <div className="flex items-center justify-between max-w-2xl mx-auto pt-4 px-4">
          {[1, 2, 3, 4, 5].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                  step === s
                    ? 'bg-brand-500 text-white ring-4 ring-brand-500/20 scale-110 shadow-lg'
                    : step > s
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                }`}
              >
                {step > s ? <Check className="w-5 h-5" /> : s}
              </div>
              {s < 5 && (
                <div
                  className={`hidden sm:block w-12 sm:w-16 h-1 rounded-full ${
                    step > s ? 'bg-emerald-600' : 'bg-slate-800'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* STEP 1: Basic Information */}
      {step === 1 && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl animate-slide-up">
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Layers className="w-5 h-5 text-brand-400" /> Step 1: Trip Basic Details
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Trip Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Summer European Getaway"
                className="w-full px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-slate-100 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Start Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-slate-100 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  End Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-slate-100 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Trip Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your travel goals or highlights..."
                className="w-full px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-slate-100 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2">
                Select Cover Photo
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {presetCovers.map((url, i) => (
                  <div
                    key={i}
                    onClick={() => setCoverImage(url)}
                    className={`relative h-20 rounded-2xl overflow-hidden cursor-pointer border-2 transition-all ${
                      coverImage === url ? 'border-brand-500 scale-105 shadow-lg' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={url} alt={`Cover ${i}`} className="w-full h-full object-cover" />
                    {coverImage === url && (
                      <div className="absolute inset-0 bg-brand-600/30 flex items-center justify-center">
                        <Check className="w-5 h-5 text-white" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Choose Cities */}
      {step === 2 && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl animate-slide-up">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-sky-400" /> Step 2: Add Destinations
            </h2>
            <span className="text-xs font-bold text-brand-400">
              {selectedCities.length} Selected
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 max-h-[420px] overflow-y-auto pr-1 no-scrollbar">
            {MOCK_CITIES.map((city) => {
              const isSelected = selectedCities.some((c) => c.id === city.id);
              return (
                <div
                  key={city.id}
                  onClick={() => handleToggleCity(city)}
                  className={`group relative rounded-2xl overflow-hidden cursor-pointer border-2 transition-all p-3 flex items-center gap-3 ${
                    isSelected
                      ? 'bg-brand-950/60 border-brand-500 text-white shadow-lg'
                      : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800 text-slate-300'
                  }`}
                >
                  <img
                    src={city.image}
                    alt={city.name}
                    className="w-14 h-14 rounded-xl object-cover"
                  />
                  <div className="flex-1 truncate">
                    <h4 className="font-bold text-sm text-slate-100">{city.name}</h4>
                    <p className="text-xs text-slate-400">{city.country}</p>
                    <span className="text-[10px] text-amber-400 font-semibold">{city.costIndex} • ${city.costPerDay}/day</span>
                  </div>
                  {isSelected && (
                    <div className="w-6 h-6 rounded-full bg-brand-500 text-white flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 3: Choose Activities */}
      {step === 3 && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl animate-slide-up">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" /> Step 3: Add Activities
            </h2>
            <span className="text-xs font-bold text-emerald-400">
              {selectedActivities.length} Activities Selected
            </span>
          </div>

          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1 no-scrollbar">
            {MOCK_ACTIVITIES.map((act) => {
              const isSelected = selectedActivities.some((a) => a.id === act.id);
              const city = MOCK_CITIES.find((c) => c.id === act.cityId);

              return (
                <div
                  key={act.id}
                  onClick={() => handleToggleActivity(act)}
                  className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-emerald-950/40 border-emerald-500/60 text-white'
                      : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img src={act.image} alt={act.name} className="w-12 h-12 rounded-xl object-cover" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-100">{act.name}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-700 text-sky-300 font-semibold">
                          {city?.name}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 flex items-center gap-3 mt-1">
                        <span>{act.category}</span>
                        <span>• {act.duration}</span>
                        <span className="text-emerald-400 font-bold">${act.cost}</span>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      isSelected
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    {isSelected ? 'Added' : 'Add'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 4: Budget Setting */}
      {step === 4 && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl animate-slide-up">
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-emerald-400" /> Step 4: Estimated Budget Target
          </h2>

          <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-4 text-center">
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
              Set Total Planned Trip Budget
            </p>
            <div className="text-4xl font-extrabold text-brand-400 flex items-center justify-center gap-1">
              <span>$</span>
              <input
                type="number"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-44 text-center bg-transparent border-b-2 border-brand-500 focus:outline-none text-white font-extrabold"
              />
            </div>
            <p className="text-xs text-slate-400">
              Estimated average cost for {selectedCities.length} cities & {selectedActivities.length} activities
            </p>
          </div>
        </div>
      )}

      {/* STEP 5: Review & Create */}
      {step === 5 && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl animate-slide-up">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-white">Review Your Trip Itinerary</h2>
            <p className="text-xs text-slate-400">Double-check parameters before saving</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-4">
            <div className="flex items-center gap-4">
              <img src={coverImage} alt={name} className="w-20 h-20 rounded-2xl object-cover" />
              <div>
                <h3 className="text-lg font-bold text-white">{name}</h3>
                <p className="text-xs text-slate-400">{startDate} to {endDate}</p>
                <p className="text-xs text-brand-400 font-bold mt-1">Total Target: ${budget.toLocaleString()}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-700 grid grid-cols-2 gap-4 text-xs text-slate-300">
              <div>
                <span className="font-bold text-slate-400 block mb-1">Destinations ({selectedCities.length})</span>
                <p className="font-semibold text-slate-200">{selectedCities.map((c) => c.name).join(', ')}</p>
              </div>
              <div>
                <span className="font-bold text-slate-400 block mb-1">Activities ({selectedActivities.length})</span>
                <p className="font-semibold text-slate-200">{selectedActivities.slice(0, 3).map((a) => a.name).join(', ')}...</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Footer Controls */}
      <div className="flex items-center justify-between pt-4">
        <button
          disabled={step === 1}
          onClick={() => setStep(step - 1)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-700 text-slate-300 font-semibold text-sm hover:bg-slate-800 disabled:opacity-30 transition-all"
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </button>

        {step < 5 ? (
          <button
            onClick={() => setStep(step + 1)}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm shadow-lg transition-all"
          >
            Next Step <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleCreateTrip}
            className="flex items-center gap-2 px-7 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-extrabold text-sm shadow-xl shadow-emerald-900/40 transition-all scale-105"
          >
            <Sparkles className="w-5 h-5 text-amber-300" /> Create Trip Now
          </button>
        )}
      </div>
    </div>
  );
};
