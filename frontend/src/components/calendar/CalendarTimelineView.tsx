import React from 'react';
import { Trip } from '../../types';
import { formatDate, formatCurrency, getTripDaysCount, getCategoryBadge } from '../../lib/utils';
import { Clock, Navigation } from 'lucide-react';

interface CalendarTimelineViewProps {
  trip: Trip;
}

export const CalendarTimelineView: React.FC<CalendarTimelineViewProps> = ({ trip }) => {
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

    const dayActivities: any[] = [];
    let dayTotalCost = 0;

    trip.stops.forEach((stop) => {
      stop.activities.forEach((act) => {
        const actDateStr = new Date(act.date).toISOString().split('T')[0];
        if (actDateStr === dateStr) {
          const cost =
            act.customCost !== null && act.customCost !== undefined
              ? act.customCost
              : act.activity?.estimatedCost || 0;
          dayTotalCost += cost;
          dayActivities.push({ ...act, city: stop.city?.name, cost });
        }
      });
    });

    return {
      dayNumber: i + 1,
      date: d,
      dateStr,
      matchingStops,
      dayActivities,
      dayTotalCost,
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Visual Calendar & Schedule</h3>
          <p className="text-xs text-slate-500">
            Day-by-day activity blocks, travel times, and daily estimated costs.
          </p>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {daysList.map((day) => (
          <div
            key={day.dayNumber}
            className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all hover:shadow hover:border-emerald-300 min-h-[260px]"
          >
            {/* Day Header Card */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  Day {day.dayNumber}
                </span>
                <h4 className="text-sm font-bold text-slate-900 mt-1">
                  {formatDate(day.date, 'EEE, MMM d')}
                </h4>
              </div>

              {day.matchingStops[0] && (
                <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-1 rounded-lg">
                  {day.matchingStops[0].city.name}
                </span>
              )}
            </div>

            {/* Activities for this day */}
            <div className="flex-1 space-y-2 overflow-y-auto max-h-56 pr-1">
              {day.dayActivities.length > 0 ? (
                day.dayActivities.map((act, i) => {
                  const category = act.activity?.category || 'Sightseeing';
                  const title = act.customTitle || act.activity?.name || 'Activity';
                  const b = getCategoryBadge(category);
                  return (
                    <div
                      key={act.id || i}
                      className={`rounded-xl p-2.5 border ${b.bg} ${b.border} transition-transform hover:scale-[1.02]`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className={`text-[10px] font-bold ${b.text}`}>{category}</span>
                        {act.startTime && (
                          <span className="text-[10px] text-slate-500 font-semibold flex items-center gap-0.5">
                            <Clock className="h-2.5 w-2.5" />
                            {act.startTime}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-slate-900 truncate">{title}</p>
                      <div className="flex items-center justify-between mt-1 text-[11px] text-slate-600">
                        {act.transportMode && (
                          <span className="flex items-center gap-0.5">
                            <Navigation className="h-2.5 w-2.5 text-slate-400" />
                            {act.transportMode}
                          </span>
                        )}
                        <span className="font-bold text-emerald-700 ml-auto">
                          {formatCurrency(act.cost)}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="flex h-full items-center justify-center py-8 text-center text-xs text-slate-400 italic">
                  Free day / No activities
                </div>
              )}
            </div>

            {/* Day Total Footer */}
            {day.dayTotalCost > 0 && (
              <div className="mt-auto pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold">
                <span className="text-slate-500">Day Total:</span>
                <span className="text-emerald-700">{formatCurrency(day.dayTotalCost)}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
