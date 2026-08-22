import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Trip } from '../types';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import {
  Calendar,
  DollarSign,
  MapPin,
  Clock,
  Navigation,
  Copy,
  Compass,
  Sparkles,
  Share2,
} from 'lucide-react';
import { formatDateRange, formatCurrency, getTripDaysCount, formatDate, getCategoryBadge } from '../lib/utils';

export const PublicTripPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { success, error } = useToast();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [cloning, setCloning] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (slug) {
      loadPublicTrip(slug);
    }
  }, [slug]);

  const loadPublicTrip = async (publicSlug: string) => {
    try {
      setLoading(true);
      const res = await api.getPublicTrip(publicSlug);
      setTrip(res.trip);
    } catch (err: any) {
      error(err.message || 'Public itinerary not found');
    } finally {
      setLoading(false);
    }
  };

  const handleCloneToAccount = async () => {
    if (!trip) return;
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      setCloning(true);
      const res = await api.cloneTrip(trip.id);
      success('Trip copied to your account! You can now customize your itinerary.');
      navigate(`/trips/${res.tripId}`);
    } catch (err: any) {
      error(err.message || 'Failed to copy trip');
    } finally {
      setCloning(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    success('Public link copied!');
    setTimeout(() => setCopied(false), 3000);
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-r-transparent"></div>
        <p className="mt-2 text-xs font-semibold text-slate-500">Loading public travel itinerary...</p>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-4">
        <Compass className="h-12 w-12 text-slate-400 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">Itinerary Not Found</h2>
        <p className="text-xs text-slate-500">
          This itinerary is either private or the sharing link has expired.
        </p>
        <Button variant="primary" onClick={() => navigate('/')}>
          Go to GlobeTrotter Home
        </Button>
      </div>
    );
  }

  const days = getTripDaysCount(trip.startDate, trip.endDate);
  const cities = Array.from(new Set(trip.stops?.map((s) => s.city?.name).filter(Boolean)));

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Top Banner Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-white font-bold">
            <Compass className="h-5 w-5" />
          </div>
          <span className="text-base font-extrabold text-slate-900">GlobeTrotter Shared Trip</span>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleCopyLink} className="text-xs gap-1.5">
            <Share2 className="h-3.5 w-3.5" />
            {copied ? 'Link Copied!' : 'Share'}
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={handleCloneToAccount}
            loading={cloning}
            className="text-xs gap-1.5 shadow-md shadow-emerald-600/20"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Trip to My Account
          </Button>
        </div>
      </div>

      {/* Hero Visual Card */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-950 text-white shadow-xl">
        <img
          src={trip.coverImage || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&auto=format&fit=crop&q=80'}
          alt={trip.name}
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

        <div className="relative z-10 p-6 sm:p-10 space-y-4">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 border border-emerald-500/30">
            <Sparkles className="h-3.5 w-3.5" /> Public Travel Plan
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white drop-shadow">
            {trip.name}
          </h1>

          {trip.description && (
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              {trip.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-white/10 text-xs font-semibold text-slate-200">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-emerald-400" />
              <span>{formatDateRange(trip.startDate, trip.endDate)}</span>
              <span className="text-white/60">({days} Days)</span>
            </div>

            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-emerald-400" />
              <span>{cities.join(' → ')}</span>
            </div>

            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-emerald-400" />
              <span>Budget: {formatCurrency(trip.budget)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Destination Stops Highlights */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-slate-900">Destination Route ({trip.stops?.length || 0} Cities)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {trip.stops?.map((stop, idx) => (
            <div key={stop.id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50">
              <img src={stop.city?.image} alt={stop.city?.name} className="h-12 w-12 rounded-xl object-cover" />
              <div>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                  Stop {idx + 1}
                </span>
                <h4 className="text-sm font-bold text-slate-900">{stop.city?.name}</h4>
                <p className="text-xs text-slate-500">{stop.city?.country}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Read-Only Day-by-Day Schedule */}
      <div className="space-y-6">
        <h3 className="text-xl font-bold text-slate-900">Detailed Day-by-Day Schedule</h3>

        <div className="space-y-4">
          {trip.stops?.map((stop, sIdx) => (
            <div key={stop.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white font-black text-xs">
                    {sIdx + 1}
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900">{stop.city?.name}, {stop.city?.country}</h4>
                    <p className="text-xs text-slate-500">
                      {formatDate(stop.startDate, 'MMM d')} - {formatDate(stop.endDate, 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>

                {stop.accommodationName && (
                  <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
                    🏨 {stop.accommodationName}
                  </span>
                )}
              </div>

              {/* Scheduled Activities */}
              <div className="space-y-2.5">
                {stop.activities?.map((act) => {
                  const b = getCategoryBadge(act.activity?.category || 'Sightseeing');
                  const cost = act.customCost !== null && act.customCost !== undefined ? act.customCost : act.activity?.estimatedCost || 0;
                  return (
                    <div key={act.id} className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/70">
                      <div className="flex items-center gap-3 min-w-0">
                        {act.activity?.image && (
                          <img src={act.activity.image} alt={act.activity.name} className="h-10 w-10 rounded-lg object-cover flex-shrink-0" />
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${b.bg} ${b.text}`}>
                              {act.activity?.category || 'Activity'}
                            </span>
                            {act.startTime && (
                              <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                                <Clock className="h-2.5 w-2.5" /> {act.startTime}
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-slate-900 truncate mt-0.5">
                            {act.customTitle || act.activity?.name}
                          </p>
                        </div>
                      </div>

                      <span className="text-xs font-bold text-emerald-700 bg-white px-2 py-1 rounded-lg border border-emerald-200 shadow-sm">
                        {formatCurrency(cost)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA to Fork / Copy */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-800 p-8 text-center text-white shadow-xl space-y-3">
        <Sparkles className="h-8 w-8 mx-auto text-emerald-200" />
        <h3 className="text-2xl font-black">Like this travel itinerary?</h3>
        <p className="text-xs sm:text-sm text-emerald-100 max-w-md mx-auto leading-relaxed">
          Clone this complete trip with all destination stops and activities into your GlobeTrotter account to start customizing!
        </p>
        <Button
          variant="secondary"
          size="lg"
          onClick={handleCloneToAccount}
          loading={cloning}
          className="bg-white text-emerald-950 hover:bg-slate-100 font-extrabold shadow-lg"
        >
          <Copy className="h-4 w-4 text-emerald-600" />
          Clone Itinerary to My Account
        </Button>
      </div>
    </div>
  );
};
