import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Trip, BudgetBreakdown } from '../types';
import { ItineraryBuilder } from '../components/itinerary/ItineraryBuilder';
import { CalendarTimelineView } from '../components/calendar/CalendarTimelineView';
import { BudgetOverview } from '../components/budget/BudgetOverview';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';
import {
  Calendar,
  DollarSign,
  Share2,
  Settings,
  ArrowLeft,
  MapPin,
  Clock,
  Sparkles,
  Copy,
  Globe,
  Lock,
} from 'lucide-react';
import { formatDateRange, formatCurrency, getTripDaysCount } from '../lib/utils';

export const TripDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { success, error } = useToast();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [budgetData, setBudgetData] = useState<BudgetBreakdown | null>(null);
  const [activeTab, setActiveTab] = useState<'itinerary' | 'calendar' | 'budget' | 'settings'>('itinerary');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (id) {
      loadTripData(id);
    }
  }, [id]);

  const loadTripData = async (tripId: string) => {
    try {
      setLoading(true);
      const [tripRes, budgetRes] = await Promise.all([
        api.getTripById(tripId),
        api.getTripBudget(tripId),
      ]);
      setTrip(tripRes.trip);
      setBudgetData(budgetRes.budget);
    } catch (err: any) {
      error(err.message || 'Failed to load trip');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleShare = async () => {
    if (!trip) return;
    try {
      const res = await api.toggleShareTrip(trip.id, !trip.isPublic);
      setTrip({ ...trip, isPublic: res.isPublic, publicSlug: res.publicSlug });
      success(res.message);
    } catch (err: any) {
      error('Failed to update share status');
    }
  };

  const handleCopyShareLink = () => {
    if (!trip?.publicSlug) return;
    const url = `${window.location.origin}/share/${trip.publicSlug}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    success('Public link copied to clipboard!');
    setTimeout(() => setCopied(false), 3000);
  };

  if (loading || !trip) {
    return (
      <div className="py-24 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-r-transparent"></div>
        <p className="mt-2 text-xs font-semibold text-slate-500">Loading travel workspace...</p>
      </div>
    );
  }

  const days = getTripDaysCount(trip.startDate, trip.endDate);
  const cities = Array.from(new Set(trip.stops?.map((s) => s.city?.name).filter(Boolean)));

  return (
    <div className="space-y-6">
      {/* Back Button & Title Bar */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/trips')}
          className="text-xs font-bold gap-1 text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Trips
        </Button>

        <div className="flex items-center gap-2">
          {trip.isPublic && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyShareLink}
              className="text-xs gap-1.5 border-emerald-300 text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
            >
              <Copy className="h-3.5 w-3.5" />
              {copied ? 'Copied Link!' : 'Copy Public Link'}
            </Button>
          )}

          <Button
            variant={trip.isPublic ? 'secondary' : 'outline'}
            size="sm"
            onClick={handleToggleShare}
            className="text-xs gap-1.5"
          >
            {trip.isPublic ? <Globe className="h-3.5 w-3.5 text-emerald-400" /> : <Lock className="h-3.5 w-3.5 text-slate-400" />}
            {trip.isPublic ? 'Publicly Shared' : 'Make Public'}
          </Button>
        </div>
      </div>

      {/* Hero Trip Header */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 text-white shadow-lg">
        <img
          src={trip.coverImage || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&auto=format&fit=crop&q=80'}
          alt={trip.name}
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

        <div className="relative z-10 p-6 sm:p-8 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="emerald" className="bg-emerald-500/90 text-white border-0">
              {trip.status}
            </Badge>
            {trip.isPublic && (
              <span className="text-[11px] font-bold text-white bg-emerald-600/80 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Share2 className="h-3 w-3" /> Publicly Accessible
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white drop-shadow">
            {trip.name}
          </h1>

          {trip.description && (
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {trip.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-200 pt-2 border-t border-white/10">
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-emerald-400" />
              <span>{formatDateRange(trip.startDate, trip.endDate)}</span>
              <span className="text-white/60">({days} {days === 1 ? 'day' : 'days'})</span>
            </div>

            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-emerald-400" />
              <span>{cities.length > 0 ? cities.join(' → ') : 'No stops yet'}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
              <span>Target Budget: {formatCurrency(trip.budget)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Header Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('itinerary')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'itinerary'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          Itinerary Builder
        </button>

        <button
          onClick={() => setActiveTab('calendar')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'calendar'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calendar className="h-4 w-4" />
          Visual Calendar & Timeline
        </button>

        <button
          onClick={() => setActiveTab('budget')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'budget'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <DollarSign className="h-4 w-4" />
          Budget & Visual Breakdown
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'itinerary' && (
        <ItineraryBuilder trip={trip} onRefresh={() => id && loadTripData(id)} />
      )}

      {activeTab === 'calendar' && (
        <CalendarTimelineView trip={trip} />
      )}

      {activeTab === 'budget' && budgetData && (
        <BudgetOverview
          trip={trip}
          budgetData={budgetData}
          onRefresh={() => id && loadTripData(id)}
        />
      )}
    </div>
  );
};
