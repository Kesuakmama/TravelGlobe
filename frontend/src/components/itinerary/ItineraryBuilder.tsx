import React, { useState } from 'react';
import {
  Trip,
  TripStop,
  ItineraryActivity,
} from '../../types';
import { ActivityItem } from './ActivityItem';
import { AddCityStopModal } from './AddCityStopModal';
import { AddActivityModal } from './AddActivityModal';
import { Button } from '../ui/Button';
import { formatDate, getTripDaysCount } from '../../lib/utils';
import {
  Plus,
  MapPin,
  Building,
  Trash2,
  ChevronUp,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../ui/Toast';

interface ItineraryBuilderProps {
  trip: Trip;
  onRefresh: () => void;
}

export const ItineraryBuilder: React.FC<ItineraryBuilderProps> = ({ trip, onRefresh }) => {
  const { success, error } = useToast();
  const [isAddStopOpen, setIsAddStopOpen] = useState(false);
  const [activeStopForActivity, setActiveStopForActivity] = useState<TripStop | null>(null);
  const [activeDateForActivity, setActiveDateForActivity] = useState<string>('');

  const handleDeleteStop = async (stopId: string) => {
    if (!window.confirm('Are you sure you want to remove this city stop and its scheduled activities?')) return;
    try {
      await api.deleteStop(stopId);
      success('Stop removed from itinerary');
      onRefresh();
    } catch (err: any) {
      error(err.message || 'Failed to remove stop');
    }
  };

  const handleMoveStop = async (index: number, direction: 'up' | 'down') => {
    const newStops = [...trip.stops];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newStops.length) return;

    const temp = newStops[index];
    newStops[index] = newStops[targetIdx];
    newStops[targetIdx] = temp;

    try {
      await api.reorderStops(trip.id, newStops.map((s) => s.id));
      onRefresh();
    } catch (err: any) {
      error('Failed to reorder stops');
    }
  };

  const handleDeleteActivity = async (activityId: string) => {
    try {
      await api.deleteItineraryActivity(activityId);
      success('Activity removed');
      onRefresh();
    } catch (err: any) {
      error(err.message || 'Failed to delete activity');
    }
  };

  const handleMoveActivity = async (stop: TripStop, actIndex: number, direction: 'up' | 'down') => {
    const acts = [...stop.activities];
    const targetIdx = direction === 'up' ? actIndex - 1 : actIndex + 1;
    if (targetIdx < 0 || targetIdx >= acts.length) return;

    const temp = acts[actIndex];
    acts[actIndex] = acts[targetIdx];
    acts[targetIdx] = temp;

    try {
      await api.reorderActivities(stop.id, acts.map((a) => a.id));
      onRefresh();
    } catch (err: any) {
      error('Failed to reorder activities');
    }
  };

  const tripStartDate = new Date(trip.startDate);
  const totalDays = getTripDaysCount(trip.startDate, trip.endDate);

  const daysList = Array.from({ length: totalDays }).map((_, i) => {
    const d = new Date(tripStartDate);
    d.setDate(tripStartDate.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];

    const matchingStops = trip.stops.filter((stop) => {
      const stopStart = new Date(stop.startDate).toISOString().split('T')[0];
      const stopEnd = new Date(stop.endDate).toISOString().split('T')[0];
      return dateStr >= stopStart && dateStr <= stopEnd;
    });

    const dayActivities: { activity: ItineraryActivity; stop: TripStop; index: number }[] = [];
    trip.stops.forEach((stop) => {
      stop.activities.forEach((act, actIdx) => {
        const actDateStr = new Date(act.date).toISOString().split('T')[0];
        if (actDateStr === dateStr) {
          dayActivities.push({ activity: act, stop, index: actIdx });
        }
      });
    });

    return {
      dayNumber: i + 1,
      date: d,
      dateStr,
      matchingStops,
      dayActivities,
    };
  });

  return (
    <div className="space-y-8">
      {/* Multi-City Overview Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">Destination Route & City Stops</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Organize multi-city sequence, hotel accommodations, and stay dates.
            </p>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsAddStopOpen(true)}
            className="self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            Add Destination Stop
          </Button>
        </div>

        {/* City Stops Grid / Pills */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-4">
          {trip.stops.length > 0 ? (
            trip.stops.map((stop, idx) => (
              <div
                key={stop.id}
                className="relative flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 hover:bg-white hover:shadow-sm transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={stop.city?.image}
                    alt={stop.city?.name}
                    className="h-11 w-11 rounded-xl object-cover flex-shrink-0 shadow-sm"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                        Stop {idx + 1}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 truncate">{stop.city?.name}</h4>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {formatDate(stop.startDate, 'MMM d')} - {formatDate(stop.endDate, 'MMM d')}
                    </p>
                    {stop.accommodationName && (
                      <p className="text-[10px] text-slate-600 truncate flex items-center gap-1 mt-0.5">
                        <Building className="h-3 w-3 text-slate-400" />
                        {stop.accommodationName}
                      </p>
                    )}
                  </div>
                </div>

                {/* Stop Reordering & Delete */}
                <div className="flex items-center gap-1">
                  <div className="flex flex-col">
                    <button
                      onClick={() => handleMoveStop(idx, 'up')}
                      disabled={idx === 0}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20 transition-colors"
                      title="Move stop earlier"
                    >
                      <ChevronUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleMoveStop(idx, 'down')}
                      disabled={idx === trip.stops.length - 1}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20 transition-colors"
                      title="Move stop later"
                    >
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    onClick={() => handleDeleteStop(stop.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Remove stop"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-300">
              <MapPin className="h-8 w-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">No destination stops added yet</p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Add cities like Paris, Tokyo, or Rome to begin scheduling daily activities.
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAddStopOpen(true)}
                className="mt-3 text-xs"
              >
                <Plus className="h-4 w-4" />
                Add First Stop
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Day-by-Day Timeline */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Day-by-Day Itinerary Schedule</h3>
            <p className="text-xs text-slate-500">
              {totalDays} days planned from {formatDate(trip.startDate)} to {formatDate(trip.endDate)}
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {daysList.map((day) => {
            const currentStop = day.matchingStops[0] || trip.stops[0];

            return (
              <div
                key={day.dayNumber}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all"
              >
                {/* Day Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white font-extrabold text-sm shadow-sm">
                      D{day.dayNumber}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900">
                          {formatDate(day.date, 'EEEE, MMMM d')}
                        </h4>
                        {day.matchingStops.map((s) => (
                          <span
                            key={s.id}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200"
                          >
                            <MapPin className="h-3 w-3" />
                            {s.city.name}
                          </span>
                        ))}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {day.dayActivities.length} {day.dayActivities.length === 1 ? 'activity' : 'activities'} scheduled
                      </p>
                    </div>
                  </div>

                  {/* Add Activity to this Day Button */}
                  {currentStop && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setActiveStopForActivity(currentStop);
                        setActiveDateForActivity(day.dateStr);
                      }}
                      className="text-xs self-start sm:self-auto gap-1 text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Activity to Day {day.dayNumber}
                    </Button>
                  )}
                </div>

                {/* Day Activities List */}
                <div className="space-y-2.5">
                  {day.dayActivities.length > 0 ? (
                    day.dayActivities.map((item, actIdx) => (
                      <ActivityItem
                        key={item.activity.id}
                        activity={item.activity}
                        onDelete={handleDeleteActivity}
                        onMoveUp={() => handleMoveActivity(item.stop, item.index, 'up')}
                        onMoveDown={() => handleMoveActivity(item.stop, item.index, 'down')}
                        canMoveUp={actIdx > 0}
                        canMoveDown={actIdx < day.dayActivities.length - 1}
                      />
                    ))
                  ) : (
                    <div className="py-6 text-center bg-slate-50/60 rounded-xl border border-dashed border-slate-200">
                      <Sparkles className="h-5 w-5 text-slate-400 mx-auto mb-1" />
                      <p className="text-xs font-semibold text-slate-600">No activities scheduled for this day</p>
                      {currentStop && (
                        <button
                          onClick={() => {
                            setActiveStopForActivity(currentStop);
                            setActiveDateForActivity(day.dateStr);
                          }}
                          className="mt-1.5 text-xs text-emerald-600 hover:underline font-semibold"
                        >
                          + Explore & add activities in {currentStop.city?.name}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modals */}
      <AddCityStopModal
        trip={trip}
        isOpen={isAddStopOpen}
        onClose={() => setIsAddStopOpen(false)}
        onSuccess={() => {
          success('Destination stop added!');
          onRefresh();
        }}
      />

      {activeStopForActivity && (
        <AddActivityModal
          stop={activeStopForActivity}
          defaultDate={activeDateForActivity}
          isOpen={!!activeStopForActivity}
          onClose={() => setActiveStopForActivity(null)}
          onSuccess={() => {
            success('Activity added to itinerary!');
            onRefresh();
          }}
        />
      )}
    </div>
  );
};
