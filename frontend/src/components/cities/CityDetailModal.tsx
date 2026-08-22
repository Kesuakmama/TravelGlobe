import React from 'react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { City, Activity } from '../../types';
import { Star, MapPin, Sun, Clock } from 'lucide-react';
import { formatCurrency, getCategoryBadge } from '../../lib/utils';

interface CityDetailModalProps {
  city: City | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectActivity?: (activity: Activity) => void;
}

export const CityDetailModal: React.FC<CityDetailModalProps> = ({
  city,
  isOpen,
  onClose,
  onSelectActivity,
}) => {
  if (!city) return null;

  return (
    <Dialog isOpen={isOpen} onClose={onClose} maxWidth="2xl">
      <div className="space-y-4 -mt-2">
        {/* Hero Image */}
        <div className="relative h-48 w-full overflow-hidden rounded-xl">
          <img src={city.image} alt={city.name} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <span className="text-[11px] font-bold text-white bg-emerald-600 px-2.5 py-0.5 rounded-full">
              {city.region}
            </span>
            <h2 className="text-2xl font-black mt-1 drop-shadow">{city.name}</h2>
            <p className="text-xs text-slate-200 flex items-center gap-1 mt-0.5">
              <MapPin className="h-3.5 w-3.5 text-emerald-400" />
              {city.country}
            </p>
          </div>
        </div>

        {/* Quick Details */}
        <div className="grid grid-cols-3 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/60 text-center">
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400">Popularity</p>
            <p className="text-sm font-bold text-amber-500 flex items-center justify-center gap-1 mt-0.5">
              <Star className="h-3.5 w-3.5 fill-current" /> {city.popularity}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400">Best Season</p>
            <p className="text-xs font-bold text-slate-800 mt-0.5">{city.bestSeason || 'Spring / Fall'}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400">Climate</p>
            <p className="text-xs font-bold text-slate-800 mt-0.5">{city.climate || 'Temperate'}</p>
          </div>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed">{city.description}</p>

        {/* Available Activities Catalog in this City */}
        <div className="pt-2">
          <h4 className="text-sm font-bold text-slate-900 mb-3">
            Curated Experiences in {city.name} ({city.activities?.length || 0})
          </h4>

          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {city.activities?.map((act) => {
              const b = getCategoryBadge(act.category);
              return (
                <div
                  key={act.id}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  <img src={act.image} alt={act.name} className="h-12 w-12 rounded-lg object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${b.bg} ${b.text}`}>
                        {act.category}
                      </span>
                      <span className="text-[10px] text-slate-500 flex items-center gap-1">
                        <Clock className="h-2.5 w-2.5" /> {act.duration}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 truncate">{act.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-emerald-700">{formatCurrency(act.estimatedCost)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-100">
          <Button variant="primary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
