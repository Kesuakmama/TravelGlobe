import React, { useState, useEffect } from 'react';
import { Dialog } from '../ui/Dialog';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Activity, TripStop } from '../../types';
import { api } from '../../services/api';
import { Clock } from 'lucide-react';
import { formatCurrency, getCategoryBadge } from '../../lib/utils';

interface AddActivityModalProps {
  stop: TripStop;
  defaultDate?: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AddActivityModal: React.FC<AddActivityModalProps> = ({
  stop,
  defaultDate,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [cityActivities, setCityActivities] = useState<Activity[]>([]);
  const [isCustom, setIsCustom] = useState<boolean>(false);
  const [selectedActivityId, setSelectedActivityId] = useState<string>('');
  const [customTitle, setCustomTitle] = useState<string>('');
  const [date, setDate] = useState<string>(
    defaultDate || stop.startDate.split('T')[0]
  );
  const [startTime, setStartTime] = useState<string>('10:00');
  const [endTime, setEndTime] = useState<string>('12:30');
  const [customCost, setCustomCost] = useState<number>(0);
  const [transportMode, setTransportMode] = useState<string>('Walk');
  const [notes, setNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (isOpen && stop.cityId) {
      api.getCityActivities(stop.cityId).then((res) => {
        setCityActivities(res.activities);
        if (res.activities.length > 0) {
          setSelectedActivityId(res.activities[0].id);
          setCustomCost(res.activities[0].estimatedCost);
        }
      });
    }
  }, [isOpen, stop.cityId]);

  const handleSelectActivity = (act: Activity) => {
    setSelectedActivityId(act.id);
    setIsCustom(false);
    setCustomCost(act.estimatedCost);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError('');
      await api.addActivityToStop(stop.id, {
        activityId: isCustom ? null : selectedActivityId,
        customTitle: isCustom ? customTitle : null,
        date: new Date(date).toISOString(),
        startTime,
        endTime,
        customCost: Number(customCost) || 0,
        transportMode,
        notes: notes || null,
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to add activity');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={`Add Activity in ${stop.city?.name}`}
      description="Pick from curated attractions or create a custom plan."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl">{error}</p>}

        {/* Tab Selector: Catalog vs Custom */}
        <div className="flex rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setIsCustom(false)}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
              !isCustom ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Curated City Catalog ({cityActivities.length})
          </button>
          <button
            type="button"
            onClick={() => setIsCustom(true)}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
              isCustom ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            + Custom Activity
          </button>
        </div>

        {!isCustom ? (
          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
            {cityActivities.map((act) => {
              const isSelected = selectedActivityId === act.id;
              const b = getCategoryBadge(act.category);
              return (
                <div
                  key={act.id}
                  onClick={() => handleSelectActivity(act)}
                  className={`flex items-center gap-3 p-2.5 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <img src={act.image} alt={act.name} className="h-12 w-12 rounded-lg object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${b.bg} ${b.text}`}>
                        {act.category}
                      </span>
                      <span className="text-[11px] text-slate-500 flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {act.duration}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 truncate">{act.name}</p>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 bg-white px-2 py-1 rounded-lg border border-emerald-200 shadow-sm">
                    {formatCurrency(act.estimatedCost)}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <Input
            label="Activity Name / Title"
            placeholder="e.g. Sunset drinks at rooftop bar, Souvenir shopping"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            required={isCustom}
          />
        )}

        {/* Date & Times */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label="Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
          <Input
            label="Start Time"
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
          <Input
            label="End Time"
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
        </div>

        {/* Cost & Transport */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Estimated Cost ($)"
            type="number"
            min="0"
            step="1"
            value={customCost || ''}
            onChange={(e) => setCustomCost(Number(e.target.value))}
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Transport Mode
            </label>
            <select
              value={transportMode}
              onChange={(e) => setTransportMode(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none"
            >
              <option value="Walk">🚶 Walking</option>
              <option value="Metro">🚇 Metro / Subway</option>
              <option value="Taxi">🚕 Taxi / Uber</option>
              <option value="Train">🚆 Train</option>
              <option value="Bicycle">🚲 Bicycle</option>
            </select>
          </div>
        </div>

        <Input
          label="Notes / Booking Confirmation"
          placeholder="e.g. Tickets on phone, reservation under Alex"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button variant="outline" size="sm" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit" loading={submitting}>
            Add to Itinerary
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
