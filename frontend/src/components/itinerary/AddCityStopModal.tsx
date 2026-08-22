import React, { useState, useEffect } from 'react';
import { Dialog } from '../ui/Dialog';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { City, Trip } from '../../types';
import { api } from '../../services/api';
import { Search } from 'lucide-react';

interface AddCityStopModalProps {
  trip: Trip;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AddCityStopModal: React.FC<AddCityStopModalProps> = ({
  trip,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [cities, setCities] = useState<City[]>([]);
  const [selectedCityId, setSelectedCityId] = useState<string>('');
  const [startDate, setStartDate] = useState<string>(trip.startDate.split('T')[0]);
  const [endDate, setEndDate] = useState<string>(trip.endDate.split('T')[0]);
  const [accommodationName, setAccommodationName] = useState<string>('');
  const [accommodationCost, setAccommodationCost] = useState<number>(0);
  const [notes, setNotes] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      loadCities();
    }
  }, [isOpen]);

  const loadCities = async () => {
    try {
      const res = await api.getCities();
      setCities(res.cities);
      if (res.cities.length > 0 && !selectedCityId) {
        setSelectedCityId(res.cities[0].id);
      }
    } catch (err: any) {
      console.error(err);
    }
  };

  const filteredCities = cities.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.country.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCityId) {
      setError('Please select a city');
      return;
    }
    try {
      setSubmitting(true);
      setError('');
      await api.addStop(trip.id, {
        cityId: selectedCityId,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        accommodationName: accommodationName || null,
        accommodationCost: Number(accommodationCost) || 0,
        notes: notes || null,
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to add stop');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Add Destination Stop"
      description="Add a city stop to your multi-city trip itinerary."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl">{error}</p>}

        {/* City Picker Search */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
            Select Destination City
          </label>
          <Input
            placeholder="Search 20+ cities by name or country..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-48 overflow-y-auto p-1 mt-2">
            {filteredCities.map((city) => (
              <div
                key={city.id}
                onClick={() => setSelectedCityId(city.id)}
                className={`flex items-center gap-2 p-2 rounded-xl border cursor-pointer transition-all ${
                  selectedCityId === city.id
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold ring-2 ring-emerald-500/20'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800'
                }`}
              >
                <img src={city.image} alt={city.name} className="h-8 w-8 rounded-lg object-cover" />
                <div className="min-w-0">
                  <p className="text-xs truncate">{city.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">{city.country}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dates */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Stop Start Date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
          <Input
            label="Stop End Date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            required
          />
        </div>

        {/* Accommodation Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Accommodation / Hotel Name (Optional)"
            placeholder="e.g. Grand Hotel Boutique"
            value={accommodationName}
            onChange={(e) => setAccommodationName(e.target.value)}
          />
          <Input
            label="Est. Accommodation Cost ($)"
            type="number"
            min="0"
            step="1"
            placeholder="0"
            value={accommodationCost || ''}
            onChange={(e) => setAccommodationCost(Number(e.target.value))}
          />
        </div>

        <Input
          label="Stop Notes (Optional)"
          placeholder="e.g. Check-in at 2 PM, near train station"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button variant="outline" size="sm" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit" loading={submitting}>
            Add Destination
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
