export interface User {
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
