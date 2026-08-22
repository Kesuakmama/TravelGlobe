import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useToast } from '../components/ui/Toast';
import { Sparkles, Calendar, DollarSign, Image, Lock, Globe } from 'lucide-react';

export const CreateTripPage: React.FC = () => {
  const navigate = useNavigate();
  const { success, error } = useToast();

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 7);
  const endDefault = new Date(tomorrow);
  endDefault.setDate(endDefault.getDate() + 10);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(tomorrow.toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(endDefault.toISOString().split('T')[0]);
  const [budget, setBudget] = useState(2500);
  const [coverImage, setCoverImage] = useState(
    'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200&auto=format&fit=crop&q=80'
  );
  const [isPublic, setIsPublic] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const sampleCovers = [
    { label: 'Parisian Charm', url: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200&auto=format&fit=crop&q=80' },
    { label: 'Tokyo Neon', url: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=1200&auto=format&fit=crop&q=80' },
    { label: 'Tropical Bali', url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1200&auto=format&fit=crop&q=80' },
    { label: 'Santorini Sunset', url: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=1200&auto=format&fit=crop&q=80' },
    { label: 'Icelandic Fjords', url: 'https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=1200&auto=format&fit=crop&q=80' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Trip name is required');
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      setFormError('End date cannot be before start date');
      return;
    }

    try {
      setSubmitting(true);
      setFormError('');
      const res = await api.createTrip({
        name,
        description,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        budget: Number(budget) || 2000,
        coverImage,
        isPublic,
      });

      success('Trip created successfully! Now add your first city stop.');
      navigate(`/trips/${res.trip.id}`);
    } catch (err: any) {
      setFormError(err.message || 'Failed to create trip');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Plan a New Adventure</h1>
        <p className="text-xs text-slate-500">
          Set up your multi-city journey details, dates, and spending budget.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        {formError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">
            {formError}
          </div>
        )}

        <Input
          label="Trip Name"
          placeholder="e.g. European Grand Odyssey 2026, Japan Golden Route"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
            Description & Notes
          </label>
          <textarea
            rows={3}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            placeholder="Brief overview, travel objectives, or companions..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* Dates */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Start Date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
          <Input
            label="End Date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            required
          />
        </div>

        {/* Budget */}
        <Input
          label="Estimated Trip Budget ($ USD)"
          type="number"
          min="100"
          step="50"
          placeholder="2500"
          value={budget}
          onChange={(e) => setBudget(Number(e.target.value))}
          required
        />

        {/* Curated Cover Photo Selector */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
            Select Cover Imagery
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {sampleCovers.map((cov, idx) => (
              <div
                key={idx}
                onClick={() => setCoverImage(cov.url)}
                className={`relative h-18 rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                  coverImage === cov.url ? 'border-emerald-600 ring-2 ring-emerald-500/30' : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img src={cov.url} alt={cov.label} className="h-full w-full object-cover" />
                <span className="absolute bottom-1 left-1 text-[9px] font-bold text-white bg-slate-950/70 px-1 rounded truncate">
                  {cov.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Privacy Toggle */}
        <div className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 bg-slate-50">
          <div className="flex items-center gap-3">
            {isPublic ? (
              <Globe className="h-5 w-5 text-emerald-600 flex-shrink-0" />
            ) : (
              <Lock className="h-5 w-5 text-slate-400 flex-shrink-0" />
            )}
            <div>
              <h4 className="text-xs font-bold text-slate-900">Public Sharing</h4>
              <p className="text-[11px] text-slate-500">Allow friends to view this itinerary via a unique public link.</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
            className="h-5 w-5 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <Button variant="outline" type="button" onClick={() => navigate('/trips')}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" loading={submitting} className="px-6">
            <Sparkles className="h-4 w-4" />
            Create Trip & Open Builder
          </Button>
        </div>
      </form>
    </div>
  );
};
