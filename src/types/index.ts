export type UserRole = 'user' | 'admin';
export type ThemeMode = 'dark' | 'light';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  profileImage: string;
  language: string;
  currency: string;
  bio?: string;
  savedCityIds: string[];
  createdAt: string;
}

export type TripStatus = 'upcoming' | 'completed' | 'draft' | 'shared';

export interface TripMember {
  id: string;
  userId: string;
  name: string;
  avatar: string;
  role: 'owner' | 'editor' | 'viewer';
}

export interface ActivityVote {
  activityId: string;
  userId: string;
  vote: 'up' | 'down';
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  timestamp: string;
}

export interface Trip {
  id: string;
  userId: string;
  name: string;
  description: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  coverImage: string;
  budget: number;
  spentBudget?: number;
  status: TripStatus;
  isPublic: boolean;
  shareCode?: string;
  stops: TripStop[];
  expenses: Expense[];
  members?: TripMember[];
  comments?: Comment[];
  createdAt: string;
  updatedAt: string;
}

export interface TripStop {
  id: string;
  tripId: string;
  cityId: string;
  cityName: string;
  country: string;
  cityImage: string;
  startDate: string;
  endDate: string;
  order: number;
  activities: TripActivity[];
}

export interface City {
  id: string;
  name: string;
  country: string;
  region: 'Europe' | 'Asia' | 'Americas' | 'Middle East' | 'Oceania' | 'Africa';
  image: string;
  costIndex: '$' | '$$' | '$$$' | '$$$$';
  costPerDay: number;
  popularity: number; // 1-100 score
  description: string;
  popularFor: string[];
  weatherAvg?: string;
  currency?: string;
  latitude: number;
  longitude: number;
  bestTimeToVisit: string;
}

export type ActivityCategory =
  | 'Sightseeing'
  | 'Food'
  | 'Adventure'
  | 'Culture'
  | 'Shopping'
  | 'Entertainment'
  | 'Nature';

export interface Activity {
  id: string;
  cityId: string;
  name: string;
  description: string;
  category: ActivityCategory;
  duration: string; // e.g. "2h 30m"
  cost: number;     // USD
  image: string;
  rating: number;
  locationName: string;
}

export interface TripActivity {
  id: string;
  tripStopId: string;
  activityId?: string; // Optional if custom user activity
  title: string;
  description?: string;
  category: ActivityCategory;
  date: string;       // YYYY-MM-DD
  startTime: string;  // e.g. "09:00"
  duration: string;   // e.g. "2 hours"
  cost: number;
  image?: string;
  order: number;
  completed?: boolean;
  votes?: Record<string, 'up' | 'down'>; // userId -> vote
}

export interface HiddenGem {
  id: string;
  cityId: string;
  cityName: string;
  name: string;
  description: string;
  cost: number;
  crowdLevel: 'Low' | 'Medium' | 'High';
  image: string;
  category: string;
}

export interface WishlistItem {
  id: string;
  type: 'city' | 'activity' | 'hidden_gem';
  item: City | Activity | HiddenGem;
  addedAt: string;
}

export interface WeatherData {
  cityId: string;
  cityName: string;
  tempC: number;
  condition: string;
  icon: string;
  forecast: Array<{ day: string; tempC: number; condition: string; isRainLikely: boolean }>;
}

export interface TripHealthScore {
  score: number; // 0-100
  budgetStatus: 'On Track' | 'Near Limit' | 'Over Budget';
  scheduleBalance: 'Balanced' | 'Paced' | 'Overcrowded';
  restTimeHours: number;
  densityScore: number;
  explanations: string[];
  recommendations: string[];
}

export type ExpenseCategory =
  | 'Transportation'
  | 'Accommodation'
  | 'Activities'
  | 'Meals'
  | 'Other';

export interface Expense {
  id: string;
  tripId: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  description: string;
  createdAt: string;
}

export interface BudgetSummary {
  totalPlannedBudget: number;
  totalSpent: number;
  remainingBudget: number;
  avgDailyCost: number;
  highestCostDay: { date: string; amount: number };
  categoryBreakdown: Record<ExpenseCategory, number>;
  dailyBreakdown: Array<{ date: string; amount: number; limit: number }>;
  isOverBudget: boolean;
}

export interface TripMemory {
  id: string;
  tripId: string;
  cityName: string;
  title: string;
  notes: string;
  date: string;
  photoUrl: string;
  favoriteMoment: boolean;
}

export interface TravelBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'info' | 'success' | 'warning' | 'alert';
  link?: string;
}

export interface AdminAnalytics {
  totalUsers: number;
  totalTrips: number;
  tripsCreatedThisMonth: number;
  activeUsersMonthly: number;
  topDestinations: Array<{ name: string; country: string; tripCount: number; growth: string }>;
  popularActivities: Array<{ name: string; category: string; addCount: number }>;
  userGrowth: Array<{ month: string; users: number; trips: number }>;
  recentUsers: User[];
}
