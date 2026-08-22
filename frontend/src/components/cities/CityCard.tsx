import React from 'react';
import { City } from '../../types';
import { Star, MapPin, Bookmark, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';

interface CityCardProps {
  city: City;
  onExplore: (city: City) => void;
  onQuickAddToTrip?: (city: City) => void;
  isSaved?: boolean;
  onToggleSave?: (cityId: string) => void;
}

export const CityCard: React.FC<CityCardProps> = ({
  city,
  onExplore,
  onQuickAddToTrip,
  isSaved,
  onToggleSave,
}) => {
  const costSymbols = '$'.repeat(city.costIndex || 2);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:shadow-card-hover hover:-translate-y-1">
      {/* Image Banner */}
      <div className="relative h-44 w-full overflow-hidden bg-slate-100">
        <img
          src={city.image}
          alt={city.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-800 bg-white/90 backdrop-blur-md px-2.5 py-0.5 rounded-full shadow-sm">
            {city.region}
          </span>

          {onToggleSave && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave(city.id);
              }}
              className={`p-1.5 rounded-full backdrop-blur-md transition-colors shadow-sm ${
                isSaved ? 'bg-rose-500 text-white' : 'bg-white/90 text-slate-700 hover:text-rose-500'
              }`}
              title={isSaved ? 'Remove Bookmark' : 'Save Destination'}
            >
              <Bookmark className="h-3.5 w-3.5 fill-current" />
            </button>
          )}
        </div>

        {/* Bottom City Name */}
        <div className="absolute bottom-3 left-3 right-3 text-white">
          <h3 className="text-lg font-bold drop-shadow leading-tight">{city.name}</h3>
          <p className="text-xs text-slate-200 flex items-center gap-1 mt-0.5">
            <MapPin className="h-3 w-3 text-emerald-400" />
            {city.country}
          </p>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
          <span className="flex items-center gap-1 font-bold text-amber-500">
            <Star className="h-3.5 w-3.5 fill-current" />
            {city.popularity}
          </span>
          <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
            {costSymbols} Cost
          </span>
          <span className="text-slate-500 font-medium">
            {city._count?.activities || 0} activities
          </span>
        </div>

        <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed">
          {city.description}
        </p>

        <div className="mt-auto flex items-center gap-2 pt-2 border-t border-slate-100">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 text-xs"
            onClick={() => onExplore(city)}
          >
            Explore Highlights
          </Button>

          {onQuickAddToTrip && (
            <Button
              variant="primary"
              size="sm"
              className="text-xs px-2.5"
              onClick={() => onQuickAddToTrip(city)}
              title="Add city to one of your trips"
            >
              <Sparkles className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
