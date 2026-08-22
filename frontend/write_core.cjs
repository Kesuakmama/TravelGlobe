const fs = require('fs');
const path = require('path');

const dirs = [
  'src/lib',
  'src/types',
  'src/services',
  'src/context',
  'src/components/ui',
  'src/components/layout',
  'src/components/trips',
  'src/components/itinerary',
  'src/components/calendar',
  'src/components/budget',
  'src/components/cities',
  'src/components/activities',
  'src/pages'
];

dirs.forEach(d => {
  const p = path.join(__dirname, d);
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
});

// 1. src/index.css
const indexCss = `@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply bg-slate-50 text-slate-900 font-sans;
  }
}

/* Custom modern scrollbar */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: #f1f5f9;
}
::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 9999px;
}
::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

.glass-panel {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.glass-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(8px);
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.04), 0 8px 10px -6px rgba(0, 0, 0, 0.02);
}
`;
fs.writeFileSync(path.join(__dirname, 'src', 'index.css'), indexCss, 'utf8');

// 2. src/lib/utils.ts
const utilsTs = `import { type ClassValue, clsx } from "clsx";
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
    return \`\${format(start, 'MMM d')} - \${format(end, 'MMM d, yyyy')}\`;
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
`;
fs.writeFileSync(path.join(__dirname, 'src', 'lib', 'utils.ts'), utilsTs, 'utf8');

// 3. src/types/index.ts
const typesTs = `export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  profileImage?: string;
  language: string;
  travelStyle?: string;
  createdAt: string;
}

export interface City {
  id: string;
  name: string;
  country: string;
  region: string;
  description: string;
  image: string;
  costIndex: number;
  popularity: number;
  climate?: string;
  bestSeason?: string;
  activities?: Activity[];
  _count?: {
    activities?: number;
    savedByUsers?: number;
  };
}

export interface Activity {
  id: string;
  cityId: string;
  city?: City;
  name: string;
  description: string;
  category: string;
  duration: string;
  estimatedCost: number;
  image: string;
  rating: number;
}

export interface ItineraryActivity {
  id: string;
  tripStopId: string;
  activityId?: string | null;
  activity?: Activity | null;
  customTitle?: string | null;
  date: string;
  startTime?: string | null;
  endTime?: string | null;
  order: number;
  customCost?: number | null;
  notes?: string | null;
  transportMode?: string | null;
}

export interface TripStop {
  id: string;
  tripId: string;
  cityId: string;
  city: City;
  startDate: string;
  endDate: string;
  order: number;
  accommodationName?: string | null;
  accommodationCost?: number | null;
  notes?: string | null;
  activities: ItineraryActivity[];
}

export interface TripExpense {
  id: string;
  tripId: string;
  title: string;
  category: 'Transportation' | 'Accommodation' | 'Activities' | 'Meals' | 'Other';
  amount: number;
  date: string;
  notes?: string | null;
}

export interface Trip {
  id: string;
  userId: string;
  name: string;
  description?: string | null;
  startDate: string;
  endDate: string;
  coverImage?: string | null;
  budget: number;
  isPublic: boolean;
  publicSlug?: string | null;
  status: 'Upcoming' | 'Active' | 'Completed' | 'Draft';
  createdAt: string;
  updatedAt: string;
  stops: TripStop[];
  expenses?: TripExpense[];
  cities?: string[];
  totalActivitiesCount?: number;
  totalEstimatedCost?: number;
  remainingBudget?: number;
}

export interface BudgetBreakdown {
  totalBudget: number;
  totalEstimatedCost: number;
  remainingBudget: number;
  percentUsed: number;
  isOverBudget: boolean;
  averageDailyCost: number;
  totalDays: number;
  categoryBreakdown: { name: string; amount: number; color: string }[];
  dailyExpenses: {
    day: number;
    date: string;
    formattedDate: string;
    activitiesCost: number;
    accommodationCost: number;
    otherExpenses: number;
    total: number;
  }[];
  expenses: TripExpense[];
}

export interface DashboardAnalytics {
  totalTrips: number;
  upcomingTrips: number;
  completedTrips: number;
  citiesVisited: number;
  totalEstimatedSpending: number;
  mostVisitedRegion: string;
  avgDuration: number;
}
`;
fs.writeFileSync(path.join(__dirname, 'src', 'types', 'index.ts'), typesTs, 'utf8');

// 4. src/services/api.ts
const apiTs = `const API_BASE = '/api';

function getAuthHeaders() {
  const token = localStorage.getItem('globetrotter_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: \`Bearer \${token}\` } : {}),
  };
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(\`\${API_BASE}\${endpoint}\`, {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...(options.headers || {}),
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'An error occurred with your request');
  }
  return data;
}

export const api = {
  // Auth
  signup: (body: any) => request<any>('/auth/signup', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: any) => request<any>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => request<{ user: any }>('/auth/me'),
  updateProfile: (body: any) => request<any>('/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),
  forgotPassword: (email: string) => request<any>('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),

  // Trips
  getTrips: (params?: { search?: string; status?: string; sortBy?: string; order?: string }) => {
    const q = new URLSearchParams(params as any).toString();
    return request<{ trips: any[] }>(\`/trips\${q ? '?' + q : ''}\`);
  },
  getTripById: (id: string) => request<{ trip: any }>(\`/trips/\${id}\`),
  createTrip: (body: any) => request<any>('/trips', { method: 'POST', body: JSON.stringify(body) }),
  updateTrip: (id: string, body: any) => request<any>(\`/trips/\${id}\`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteTrip: (id: string) => request<any>(\`/trips/\${id}\`, { method: 'DELETE' }),
  cloneTrip: (id: string) => request<any>(\`/trips/\${id}/clone\`, { method: 'POST' }),

  // Stops
  addStop: (tripId: string, body: any) => request<any>(\`/trips/\${tripId}/stops\`, { method: 'POST', body: JSON.stringify(body) }),
  updateStop: (id: string, body: any) => request<any>(\`/stops/\${id}\`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteStop: (id: string) => request<any>(\`/stops/\${id}\`, { method: 'DELETE' }),
  reorderStops: (tripId: string, stopIds: string[]) => request<any>(\`/trips/\${tripId}/reorder-stops\`, { method: 'PUT', body: JSON.stringify({ stopIds }) }),

  // Activities
  getActivities: (params?: { category?: string; cityId?: string; search?: string; maxCost?: number }) => {
    const q = new URLSearchParams(params as any).toString();
    return request<{ activities: any[] }>(\`/activities\${q ? '?' + q : ''}\`);
  },
  getCityActivities: (cityId: string) => request<{ activities: any[] }>(\`/activities/by-city/\${cityId}\`),
  addActivityToStop: (stopId: string, body: any) => request<any>(\`/stops/\${stopId}/activities\`, { method: 'POST', body: JSON.stringify(body) }),
  updateItineraryActivity: (id: string, body: any) => request<any>(\`/activities/itinerary/\${id}\`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteItineraryActivity: (id: string) => request<any>(\`/activities/itinerary/\${id}\`, { method: 'DELETE' }),
  reorderActivities: (stopId: string, activityIds: string[]) => request<any>(\`/stops/\${stopId}/reorder-activities\`, { method: 'PUT', body: JSON.stringify({ activityIds }) }),

  // Cities
  getCities: (params?: { region?: string; search?: string; costIndex?: number; sortBy?: string }) => {
    const q = new URLSearchParams(params as any).toString();
    return request<{ cities: any[] }>(\`/cities\${q ? '?' + q : ''}\`);
  },
  getCityById: (id: string) => request<{ city: any }>(\`/cities/\${id}\`),
  toggleSaveCity: (id: string) => request<any>(\`/cities/\${id}/save\`, { method: 'POST' }),
  getSavedCities: () => request<{ savedCities: any[] }>('/cities/saved'),

  // Budget
  getTripBudget: (tripId: string) => request<{ budget: any }>(\`/budget/trips/\${tripId}\`),
  addExpense: (tripId: string, body: any) => request<any>(\`/budget/trips/\${tripId}/expenses\`, { method: 'POST', body: JSON.stringify(body) }),
  deleteExpense: (id: string) => request<any>(\`/budget/expenses/\${id}\`, { method: 'DELETE' }),

  // Sharing & Public Itineraries
  toggleShareTrip: (id: string, isPublic?: boolean) => request<any>(\`/trips/\${id}/share\`, { method: 'POST', body: JSON.stringify({ isPublic }) }),
  getPublicTrip: (slug: string) => request<{ trip: any }>(\`/public/trips/\${slug}\`),

  // Analytics & Admin
  getDashboardAnalytics: () => request<{ analytics: any }>('/analytics/dashboard'),
  getAdminStats: () => request<{ stats: any }>('/admin/stats'),
};
`;
fs.writeFileSync(path.join(__dirname, 'src', 'services', 'api.ts'), apiTs, 'utf8');

// 5. src/context/AuthContext.tsx
const authContextTs = `import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  signup: (data: { name: string; email: string; password: string; travelStyle?: string }) => Promise<void>;
  logout: () => void;
  updateUser: (updatedUser: Partial<User>) => void;
  demoLogin: (role: 'alex' | 'sarah' | 'admin') => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('globetrotter_token'));
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchMe = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.getMe();
        setUser(res.user);
      } catch (err) {
        console.error('Session restore failed:', err);
        localStorage.removeItem('globetrotter_token');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchMe();
  }, [token]);

  const login = async (credentials: { email: string; password: string }) => {
    const res = await api.login(credentials);
    localStorage.setItem('globetrotter_token', res.token);
    setToken(res.token);
    setUser(res.user);
  };

  const signup = async (data: { name: string; email: string; password: string; travelStyle?: string }) => {
    const res = await api.signup(data);
    localStorage.setItem('globetrotter_token', res.token);
    setToken(res.token);
    setUser(res.user);
  };

  const logout = () => {
    localStorage.removeItem('globetrotter_token');
    setToken(null);
    setUser(null);
  };

  const updateUser = (updatedUser: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...updatedUser });
    }
  };

  const demoLogin = async (role: 'alex' | 'sarah' | 'admin') => {
    const map = {
      alex: { email: 'alex@globetrotter.com', password: 'password123' },
      sarah: { email: 'sarah@globetrotter.com', password: 'password123' },
      admin: { email: 'admin@globetrotter.com', password: 'admin123' },
    };
    await login(map[role]);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, logout, updateUser, demoLogin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
`;
fs.writeFileSync(path.join(__dirname, 'src', 'context', 'AuthContext.tsx'), authContextTs, 'utf8');

console.log('Foundation services, types, and AuthContext written.');
