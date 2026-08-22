const fs = require('fs');
const path = require('path');

const tripCardTs = `import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Share2, Trash2, Copy } from 'lucide-react';
import { Trip } from '../../types';
import { formatDateRange, formatCurrency, getTripDaysCount } from '../../lib/utils';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface TripCardProps {
  trip: Trip;
  onDelete?: (trip: Trip) => void;
  onClone?: (tripId: string) => void;
}

export const TripCard: React.FC<TripCardProps> = ({ trip, onDelete, onClone }) => {
  const navigate = useNavigate();
  const days = getTripDaysCount(trip.startDate, trip.endDate);
  const cities = trip.stops?.map((s) => s.city?.name).filter(Boolean) || [];
  const uniqueCities = Array.from(new Set(cities));

  const totalCost = trip.totalEstimatedCost || 0;
  const percentBudget = trip.budget > 0 ? Math.min(100, Math.round((totalCost / trip.budget) * 100)) : 0;
  const isOverBudget = totalCost > trip.budget;

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:shadow-card-hover hover:-translate-y-1">
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        <img
          src={trip.coverImage || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&auto=format&fit=crop&q=80'}
          alt={trip.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
          <Badge
            variant={
              trip.status === 'Upcoming'
                ? 'emerald'
                : trip.status === 'Active'
                ? 'blue'
                : trip.status === 'Completed'
                ? 'default'
                : 'amber'
            }
            className="shadow-sm backdrop-blur-md bg-white/90 font-bold"
          >
            {trip.status}
          </Badge>

          {trip.isPublic && (
            <span className="flex items-center gap-1 text-[11px] font-bold text-white bg-emerald-600/90 backdrop-blur-md px-2.5 py-1 rounded-full shadow-sm">
              <Share2 className="h-3 w-3" />
              Public
            </span>
          )}
        </div>

        <div className="absolute bottom-3 left-3 right-3 text-white">
          <h3 className="text-lg font-bold leading-snug tracking-tight text-white drop-shadow">
            {trip.name}
          </h3>
          <div className="flex items-center gap-2 text-xs text-slate-200 mt-1">
            <Calendar className="h-3.5 w-3.5 text-emerald-400" />
            <span>{formatDateRange(trip.startDate, trip.endDate)}</span>
            <span>•</span>
            <span className="font-semibold text-white">{days} {days === 1 ? 'day' : 'days'}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-3 flex-wrap">
          <MapPin className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
          {uniqueCities.length > 0 ? (
            uniqueCities.map((city, idx) => (
              <span key={idx} className="bg-slate-100 px-2 py-0.5 rounded-md font-medium text-slate-700">
                {city}
              </span>
            ))
          ) : (
            <span className="text-slate-400 italic">No stops added yet</span>
          )}
        </div>

        <div className="mt-auto space-y-1.5 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-500">Est. Spending</span>
            <span className={isOverBudget ? "text-rose-600 font-bold" : "text-slate-900"}>
              {formatCurrency(totalCost)} / <span className="text-slate-400 font-normal">{formatCurrency(trip.budget)}</span>
            </span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isOverBudget ? 'bg-rose-500' : percentBudget > 80 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${percentBudget}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-100">
          <Button
            variant="primary"
            size="sm"
            className="flex-1 text-xs"
            onClick={() => navigate(`/trips/${trip.id}`)}
          >
            Manage Itinerary
          </Button>

          {onClone && (
            <Button
              variant="outline"
              size="icon"
              title="Duplicate Trip"
              onClick={() => onClone(trip.id)}
              className="h-8 w-8 text-slate-600 hover:text-slate-900"
            >
              <Copy className="h-3.5 w-3.5" />
            </Button>
          )}

          {onDelete && (
            <Button
              variant="outline"
              size="icon"
              title="Delete Trip"
              onClick={() => onDelete(trip)}
              className="h-8 w-8 text-rose-600 hover:bg-rose-50 hover:border-rose-200"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
`;
fs.writeFileSync(path.join(__dirname, 'src', 'components', 'trips', 'TripCard.tsx'), tripCardTs, 'utf8');

const deleteDialogTs = `import React from 'react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { AlertTriangle } from 'lucide-react';
import { Trip } from '../../types';

interface DeleteTripDialogProps {
  trip: Trip | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  loading?: boolean;
}

export const DeleteTripDialog: React.FC<DeleteTripDialogProps> = ({
  trip,
  isOpen,
  onClose,
  onConfirm,
  loading,
}) => {
  if (!trip) return null;

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Delete Trip"
      description="This action cannot be undone."
      maxWidth="sm"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-xl bg-rose-50 p-3.5 border border-rose-200/60 text-rose-800 text-sm">
          <AlertTriangle className="h-5 w-5 text-rose-600 flex-shrink-0" />
          <p>
            Are you sure you want to delete <span className="font-bold">{trip.name}</span>? All day stops, activities, and budget records will be permanently removed.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="danger" size="sm" onClick={onConfirm} loading={loading}>
            Delete Trip
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
`;
fs.writeFileSync(path.join(__dirname, 'src', 'components', 'trips', 'DeleteTripDialog.tsx'), deleteDialogTs, 'utf8');

console.log('TripCard & DeleteTripDialog written.');
