import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO, differenceInDays } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function formatDateRange(startDate: string | Date, endDate: string | Date): string {
  try {
    const start = typeof startDate === 'string' ? parseISO(startDate) : startDate;
    const end = typeof endDate === 'string' ? parseISO(endDate) : endDate;
    return `${format(start, 'MMM d')} - ${format(end, 'MMM d, yyyy')}`;
  } catch {
    return 'Dates unavailable';
  }
}

export function formatDate(date: string | Date, fmt = 'MMM d, yyyy'): string {
  try {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return format(d, fmt);
  } catch {
    return '';
  }
}

export function getTripDaysCount(startDate: string | Date, endDate: string | Date): number {
  try {
    const start = typeof startDate === 'string' ? parseISO(startDate) : startDate;
    const end = typeof endDate === 'string' ? parseISO(endDate) : endDate;
    return Math.max(1, differenceInDays(end, start) + 1);
  } catch {
    return 1;
  }
}

export function getCategoryBadge(category: string) {
  const map: Record<string, { bg: string; text: string; border: string }> = {
    Sightseeing: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
    Food: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
    Adventure: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
    Culture: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
    Nature: { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200' },
    Entertainment: { bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200' },
    Shopping: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  };
  return map[category] || { bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-200' };
}
