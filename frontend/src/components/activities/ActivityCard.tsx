import React from 'react';
import { Activity } from '../../types';
import { Star, Clock, MapPin, Plus } from 'lucide-react';
import { formatCurrency, getCategoryBadge } from '../../lib/utils';
import { Button } from '../ui/Button';

interface ActivityCardProps {
  activity: Activity;
  onAddToTrip?: (activity: Activity) => void;
}

export const ActivityCard: React.FC<ActivityCardProps> = ({ activity, onAddToTrip }) => {
  const b = getCategoryBadge(activity.category);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:shadow-card-hover hover:-translate-y-1">
      {/* Cover Image */}
      <div className="relative h-44 w-full overflow-hidden bg-slate-100">
        <img
          src={activity.image}
          alt={activity.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />

        {/* Category Badge & Rating */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full backdrop-blur-md border shadow-sm ${b.bg} ${b.text} ${b.border}`}>
            {activity.category}
          </span>
          <span className="text-[11px] font-bold text-white bg-slate-900/80 backdrop-blur-md px-2 py-0.5 rounded-full flex items-center gap-1">
            <Star className="h-3 w-3 text-amber-400 fill-current" />
            {activity.rating}
          </span>
        </div>

        {/* City tag */}
        {activity.city && (
          <div className="absolute bottom-3 left-3 right-3 text-white">
            <span className="text-xs text-slate-200 flex items-center gap-1 font-semibold drop-shadow">
              <MapPin className="h-3 w-3 text-emerald-400" />
              {activity.city.name}, {activity.city.country}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <h4 className="text-sm font-bold text-slate-900 leading-snug line-clamp-1 mb-1">
          {activity.name}
        </h4>
        <p className="text-xs text-slate-500 line-clamp-2 mb-3 leading-relaxed">
          {activity.description}
        </p>

        <div className="flex items-center justify-between text-xs text-slate-600 mb-3">
          <span className="flex items-center gap-1 text-slate-500">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {activity.duration}
          </span>
          <span className="font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
            {formatCurrency(activity.estimatedCost)}
          </span>
        </div>

        {onAddToTrip && (
          <div className="mt-auto pt-2 border-t border-slate-100">
            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs gap-1.5 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300"
              onClick={() => onAddToTrip(activity)}
            >
              <Plus className="h-3.5 w-3.5" />
              Add to Itinerary
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
