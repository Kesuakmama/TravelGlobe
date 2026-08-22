import {
  User,
  Trip,
  City,
  Activity,
  TripStop,
  TripActivity,
  Expense,
  ExpenseCategory,
  BudgetSummary,
  AdminAnalytics,
  HiddenGem,
  WishlistItem,
  WeatherData,
  TripHealthScore,
  TripMemory,
  TravelBadge,
  ThemeMode,
} from '../types';
import {
  INITIAL_USERS,
  MOCK_CITIES,
  MOCK_ACTIVITIES,
  INITIAL_TRIPS,
  MOCK_HIDDEN_GEMS,
  MOCK_WEATHER,
  MOCK_BADGES,
  MOCK_MEMORIES,
  MOCK_WISHLIST,
} from './mockData';

const KEYS = {
  USERS: 'gt_users',
  TRIPS: 'gt_trips',
  CITIES: 'gt_cities',
  ACTIVITIES: 'gt_activities',
  WISHLIST: 'gt_wishlist',
  MEMORIES: 'gt_memories',
  BADGES: 'gt_badges',
  CURRENT_USER_ID: 'gt_current_user_id',
  THEME_MODE: 'gt_theme_mode',
};

// Initialize LocalStorage with seed data if empty
export const initDatabase = () => {
  if (typeof window === 'undefined') return;

  if (!localStorage.getItem(KEYS.USERS)) {
    localStorage.setItem(KEYS.USERS, JSON.stringify(INITIAL_USERS));
  }
  if (!localStorage.getItem(KEYS.CITIES)) {
    localStorage.setItem(KEYS.CITIES, JSON.stringify(MOCK_CITIES));
  }
  if (!localStorage.getItem(KEYS.ACTIVITIES)) {
    localStorage.setItem(KEYS.ACTIVITIES, JSON.stringify(MOCK_ACTIVITIES));
  }
  if (!localStorage.getItem(KEYS.TRIPS)) {
    localStorage.setItem(KEYS.TRIPS, JSON.stringify(INITIAL_TRIPS));
  }
  if (!localStorage.getItem(KEYS.WISHLIST)) {
    localStorage.setItem(KEYS.WISHLIST, JSON.stringify(MOCK_WISHLIST));
  }
  if (!localStorage.getItem(KEYS.MEMORIES)) {
    localStorage.setItem(KEYS.MEMORIES, JSON.stringify(MOCK_MEMORIES));
  }
  if (!localStorage.getItem(KEYS.BADGES)) {
    localStorage.setItem(KEYS.BADGES, JSON.stringify(MOCK_BADGES));
  }
  if (!localStorage.getItem(KEYS.CURRENT_USER_ID)) {
    localStorage.setItem(KEYS.CURRENT_USER_ID, 'user-1');
  }
  if (!localStorage.getItem(KEYS.THEME_MODE)) {
    localStorage.setItem(KEYS.THEME_MODE, 'dark');
  }
};

initDatabase();

// Storage Helpers
const getStorage = <T>(key: string, defaultVal: T): T => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultVal;
  } catch {
    return defaultVal;
  }
};

const setStorage = <T>(key: string, data: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error('Storage set error:', err);
  }
};

// THEME MODE
export const getStoredTheme = (): ThemeMode => {
  return getStorage<ThemeMode>(KEYS.THEME_MODE, 'dark');
};

export const setStoredTheme = (mode: ThemeMode): void => {
  setStorage(KEYS.THEME_MODE, mode);
};

// USER API
export const getCurrentUserId = (): string => {
  return getStorage(KEYS.CURRENT_USER_ID, 'user-1');
};

export const setCurrentUserId = (id: string): void => {
  setStorage(KEYS.CURRENT_USER_ID, id);
};

export const getUsers = (): User[] => {
  return getStorage<User[]>(KEYS.USERS, INITIAL_USERS);
};

export const getUserById = (id: string): User | undefined => {
  return getUsers().find((u) => u.id === id);
};

export const updateUserProfile = (id: string, updates: Partial<User>): User => {
  const users = getUsers();
  const index = users.findIndex((u) => u.id === id);
  if (index !== -1) {
    users[index] = { ...users[index], ...updates };
    setStorage(KEYS.USERS, users);
    return users[index];
  }
  throw new Error('User not found');
};

// CITIES & HIDDEN GEMS API
export const getCities = (): City[] => {
  return getStorage<City[]>(KEYS.CITIES, MOCK_CITIES);
};

export const getCityById = (id: string): City | undefined => {
  return getCities().find((c) => c.id === id);
};

export const getHiddenGems = (cityId?: string): HiddenGem[] => {
  if (cityId) {
    return MOCK_HIDDEN_GEMS.filter((g) => g.cityId === cityId);
  }
  return MOCK_HIDDEN_GEMS;
};

export const getWeatherForCity = (cityId: string): WeatherData => {
  return (
    MOCK_WEATHER[cityId] || {
      cityId,
      cityName: 'City',
      tempC: 25,
      condition: 'Sunny & Pleasant',
      icon: '☀️',
      forecast: [
        { day: 'Today', tempC: 25, condition: 'Sunny', isRainLikely: false },
        { day: 'Tomorrow', tempC: 24, condition: 'Clear', isRainLikely: false },
      ],
    }
  );
};

// ACTIVITIES API
export const getActivities = (): Activity[] => {
  return getStorage<Activity[]>(KEYS.ACTIVITIES, MOCK_ACTIVITIES);
};

export const getActivitiesByCity = (cityId: string): Activity[] => {
  return getActivities().filter((a) => a.cityId === cityId);
};

// WISHLIST API
export const getWishlist = (): WishlistItem[] => {
  return getStorage<WishlistItem[]>(KEYS.WISHLIST, MOCK_WISHLIST);
};

export const toggleWishlistItem = (item: City | Activity | HiddenGem, type: 'city' | 'activity' | 'hidden_gem'): WishlistItem[] => {
  const current = getWishlist();
  const exists = current.some((w) => w.item.id === item.id);
  const updated = exists
    ? current.filter((w) => w.item.id !== item.id)
    : [...current, { id: `wish-${Date.now()}`, type, item, addedAt: new Date().toISOString() }];

  setStorage(KEYS.WISHLIST, updated);
  return updated;
};

export const isItemInWishlist = (itemId: string): boolean => {
  return getWishlist().some((w) => w.item.id === itemId);
};

// TRIPS API
export const getTrips = (userId?: string): Trip[] => {
  const trips = getStorage<Trip[]>(KEYS.TRIPS, INITIAL_TRIPS);
  if (userId) {
    return trips.filter((t) => t.userId === userId || t.isPublic);
  }
  return trips;
};

export const getTripById = (id: string): Trip | undefined => {
  const trips = getStorage<Trip[]>(KEYS.TRIPS, INITIAL_TRIPS);
  return trips.find((t) => t.id === id || t.shareCode === id);
};

export const createTrip = (tripData: Omit<Trip, 'id' | 'createdAt' | 'updatedAt'>): Trip => {
  const trips = getTrips();
  const newTrip: Trip = {
    ...tripData,
    id: `trip-${Date.now()}`,
    shareCode: `GT-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  trips.unshift(newTrip);
  setStorage(KEYS.TRIPS, trips);
  return newTrip;
};

export const updateTrip = (id: string, updates: Partial<Trip>): Trip => {
  const trips = getTrips();
  const index = trips.findIndex((t) => t.id === id);
  if (index !== -1) {
    trips[index] = {
      ...trips[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    setStorage(KEYS.TRIPS, trips);
    return trips[index];
  }
  throw new Error('Trip not found');
};

export const deleteTrip = (id: string): void => {
  const trips = getTrips().filter((t) => t.id !== id);
  setStorage(KEYS.TRIPS, trips);
};

export const duplicateTrip = (id: string, currentUserId: string): Trip => {
  const source = getTripById(id);
  if (!source) throw new Error('Source trip not found');

  const newTrip: Trip = {
    ...source,
    id: `trip-${Date.now()}`,
    userId: currentUserId,
    name: `${source.name} (Copy)`,
    shareCode: `GT-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
    status: 'draft',
    isPublic: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const trips = getTrips();
  trips.unshift(newTrip);
  setStorage(KEYS.TRIPS, trips);
  return newTrip;
};

// ITINERARY BUILDER MODIFICATIONS
export const addStopToTrip = (
  tripId: string,
  cityId: string,
  startDate: string,
  endDate: string
): Trip => {
  const trip = getTripById(tripId);
  const city = getCityById(cityId);
  if (!trip || !city) throw new Error('Trip or City not found');

  const newStop: TripStop = {
    id: `stop-${Date.now()}`,
    tripId,
    cityId,
    cityName: city.name,
    country: city.country,
    cityImage: city.image,
    startDate,
    endDate,
    order: trip.stops.length + 1,
    activities: [],
  };

  const updatedStops = [...trip.stops, newStop];
  return updateTrip(tripId, { stops: updatedStops });
};

export const removeStopFromTrip = (tripId: string, stopId: string): Trip => {
  const trip = getTripById(tripId);
  if (!trip) throw new Error('Trip not found');

  const updatedStops = trip.stops
    .filter((s) => s.id !== stopId)
    .map((s, idx) => ({ ...s, order: idx + 1 }));

  return updateTrip(tripId, { stops: updatedStops });
};

export const addActivityToStop = (
  tripId: string,
  stopId: string,
  activityData: Omit<TripActivity, 'id' | 'tripStopId' | 'order'>
): Trip => {
  const trip = getTripById(tripId);
  if (!trip) throw new Error('Trip not found');

  const updatedStops = trip.stops.map((stop) => {
    if (stop.id === stopId) {
      const newActivity: TripActivity = {
        ...activityData,
        id: `tact-${Date.now()}`,
        tripStopId: stopId,
        order: stop.activities.length + 1,
        completed: false,
        votes: {},
      };
      return {
        ...stop,
        activities: [...stop.activities, newActivity],
      };
    }
    return stop;
  });

  return updateTrip(tripId, { stops: updatedStops });
};

export const removeActivityFromStop = (
  tripId: string,
  stopId: string,
  activityId: string
): Trip => {
  const trip = getTripById(tripId);
  if (!trip) throw new Error('Trip not found');

  const updatedStops = trip.stops.map((stop) => {
    if (stop.id === stopId) {
      const filtered = stop.activities
        .filter((act) => act.id !== activityId)
        .map((act, idx) => ({ ...act, order: idx + 1 }));
      return { ...stop, activities: filtered };
    }
    return stop;
  });

  return updateTrip(tripId, { stops: updatedStops });
};

export const voteActivityInTrip = (
  tripId: string,
  stopId: string,
  activityId: string,
  userId: string,
  vote: 'up' | 'down'
): Trip => {
  const trip = getTripById(tripId);
  if (!trip) throw new Error('Trip not found');

  const updatedStops = trip.stops.map((stop) => {
    if (stop.id === stopId) {
      const updatedActs = stop.activities.map((act) => {
        if (act.id === activityId) {
          const currentVotes = { ...(act.votes || {}) };
          if (currentVotes[userId] === vote) {
            delete currentVotes[userId];
          } else {
            currentVotes[userId] = vote;
          }
          return { ...act, votes: currentVotes };
        }
        return act;
      });
      return { ...stop, activities: updatedActs };
    }
    return stop;
  });

  return updateTrip(tripId, { stops: updatedStops });
};

// TRIP HEALTH SCORE CALCULATOR (Requirement 19)
export const calculateTripHealth = (trip: Trip): TripHealthScore => {
  const summary = getBudgetSummary(trip);
  const totalActivities = trip.stops.reduce((acc, s) => acc + s.activities.length, 0);

  let budgetScore = 30;
  let budgetStatus: 'On Track' | 'Near Limit' | 'Over Budget' = 'On Track';

  if (summary.isOverBudget) {
    budgetScore = 10;
    budgetStatus = 'Over Budget';
  } else if (summary.totalSpent > summary.totalPlannedBudget * 0.85) {
    budgetScore = 20;
    budgetStatus = 'Near Limit';
  }

  let densityScore = 35;
  let scheduleBalance: 'Balanced' | 'Paced' | 'Overcrowded' = 'Balanced';
  if (totalActivities > 12) {
    densityScore = 20;
    scheduleBalance = 'Overcrowded';
  } else if (totalActivities < 3) {
    densityScore = 25;
    scheduleBalance = 'Paced';
  }

  const restTimeHours = Math.max(3, 8 - Math.round(totalActivities / (trip.stops.length || 1)));
  const score = Math.min(100, Math.max(40, budgetScore + densityScore + restTimeHours * 4));

  const explanations = [];
  const recommendations = [];

  if (budgetStatus === 'On Track') {
    explanations.push('Your budget allocation is well balanced across activities and lodging.');
  } else if (budgetStatus === 'Over Budget') {
    explanations.push(`Budget limit exceeded by $${Math.abs(summary.remainingBudget).toLocaleString()}.`);
    recommendations.push('Consider replacing high-cost activities with free hidden gems.');
  }

  if (scheduleBalance === 'Balanced') {
    explanations.push('Your daily pacing has ideal rest windows between sightseeing.');
  } else if (scheduleBalance === 'Overcrowded') {
    explanations.push('Your itinerary has high activity density which may cause travel fatigue.');
    recommendations.push('Add free-time windows in the afternoon for leisure walking.');
  }

  return {
    score,
    budgetStatus,
    scheduleBalance,
    restTimeHours,
    densityScore,
    explanations,
    recommendations,
  };
};

// EXPENSES & BUDGET API
export const addExpenseToTrip = (
  tripId: string,
  expense: Omit<Expense, 'id' | 'tripId' | 'createdAt'>
): Trip => {
  const trip = getTripById(tripId);
  if (!trip) throw new Error('Trip not found');

  const newExpense: Expense = {
    ...expense,
    id: `exp-${Date.now()}`,
    tripId,
    createdAt: new Date().toISOString(),
  };

  const updatedExpenses = [...(trip.expenses || []), newExpense];
  const newSpentBudget = updatedExpenses.reduce((acc, curr) => acc + curr.amount, 0);

  return updateTrip(tripId, {
    expenses: updatedExpenses,
    spentBudget: newSpentBudget,
  });
};

export const deleteExpenseFromTrip = (tripId: string, expenseId: string): Trip => {
  const trip = getTripById(tripId);
  if (!trip) throw new Error('Trip not found');

  const updatedExpenses = (trip.expenses || []).filter((e) => e.id !== expenseId);
  const newSpent = updatedExpenses.reduce((acc, curr) => acc + curr.amount, 0);

  return updateTrip(tripId, { expenses: updatedExpenses, spentBudget: newSpent });
};

export const getBudgetSummary = (trip: Trip): BudgetSummary => {
  const totalPlannedBudget = trip.budget || 0;
  const expenses = trip.expenses || [];

  let activitiesCost = 0;
  trip.stops.forEach((stop) => {
    stop.activities.forEach((act) => {
      activitiesCost += act.cost || 0;
    });
  });

  const categoryBreakdown: Record<ExpenseCategory, number> = {
    Transportation: 0,
    Accommodation: 0,
    Activities: activitiesCost,
    Meals: 0,
    Other: 0,
  };

  expenses.forEach((exp) => {
    categoryBreakdown[exp.category] = (categoryBreakdown[exp.category] || 0) + exp.amount;
  });

  const totalSpent = Object.values(categoryBreakdown).reduce((a, b) => a + b, 0);
  const remainingBudget = totalPlannedBudget - totalSpent;

  const start = new Date(trip.startDate);
  const end = new Date(trip.endDate);
  const dayDiff = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24)) + 1);
  const avgDailyCost = Math.round(totalSpent / dayDiff);

  const dayMap: Record<string, number> = {};
  expenses.forEach((e) => {
    dayMap[e.date] = (dayMap[e.date] || 0) + e.amount;
  });

  let highestCostDay = { date: trip.startDate, amount: 0 };
  Object.entries(dayMap).forEach(([date, amount]) => {
    if (amount > highestCostDay.amount) {
      highestCostDay = { date, amount };
    }
  });

  const dailyTarget = Math.round(totalPlannedBudget / dayDiff);
  const dailyBreakdown = Array.from({ length: dayDiff }).map((_, i) => {
    const current = new Date(start);
    current.setDate(start.getDate() + i);
    const dateStr = current.toISOString().split('T')[0];
    const spentOnDay = dayMap[dateStr] || (i === 0 ? Math.round(totalSpent * 0.3) : Math.round(totalSpent * 0.1));
    return {
      date: dateStr,
      amount: spentOnDay,
      limit: dailyTarget,
    };
  });

  return {
    totalPlannedBudget,
    totalSpent,
    remainingBudget,
    avgDailyCost,
    highestCostDay,
    categoryBreakdown,
    dailyBreakdown,
    isOverBudget: totalSpent > totalPlannedBudget,
  };
};

// MEMORIES API
export const getMemories = (tripId?: string): TripMemory[] => {
  const memories = getStorage<TripMemory[]>(KEYS.MEMORIES, MOCK_MEMORIES);
  if (tripId) {
    return memories.filter((m) => m.tripId === tripId);
  }
  return memories;
};

export const addMemory = (memory: Omit<TripMemory, 'id'>): TripMemory[] => {
  const current = getMemories();
  const newMem: TripMemory = { ...memory, id: `mem-${Date.now()}` };
  const updated = [newMem, ...current];
  setStorage(KEYS.MEMORIES, updated);
  return updated;
};

// BADGES API
export const getBadges = (): TravelBadge[] => {
  return getStorage<TravelBadge[]>(KEYS.BADGES, MOCK_BADGES);
};

// ADMIN ANALYTICS API
export const getAdminAnalytics = (): AdminAnalytics => {
  const users = getUsers();
  const trips = getTrips();
  const cities = getCities();

  const cityTripCounts: Record<string, number> = {};
  trips.forEach((t) => {
    t.stops.forEach((s) => {
      cityTripCounts[s.cityName] = (cityTripCounts[s.cityName] || 0) + 1;
    });
  });

  const topDestinations = cities
    .map((c) => ({
      name: c.name,
      country: c.country,
      tripCount: (cityTripCounts[c.name] || 0) + Math.floor(c.popularity / 3),
      growth: `+${Math.floor(Math.random() * 15 + 5)}%`,
    }))
    .sort((a, b) => b.tripCount - a.tripCount)
    .slice(0, 5);

  const popularActivities = [
    { name: 'Eiffel Tower Summit Access', category: 'Sightseeing', addCount: 142 },
    { name: 'Louvre Masterpieces Tour', category: 'Culture', addCount: 118 },
    { name: 'Shibuya Crossing Observatory', category: 'Sightseeing', addCount: 95 },
    { name: 'Colosseum Gladiators Arena', category: 'Culture', addCount: 88 },
    { name: 'Ubud Rice Terrace Swing', category: 'Nature', addCount: 76 },
  ];

  const userGrowth = [
    { month: 'Jan', users: 120, trips: 85 },
    { month: 'Feb', users: 180, trips: 140 },
    { month: 'Mar', users: 290, trips: 220 },
    { month: 'Apr', users: 410, trips: 350 },
    { month: 'May', users: 580, trips: 480 },
    { month: 'Jun', users: 750, trips: 620 },
  ];

  return {
    totalUsers: users.length + 840,
    totalTrips: trips.length + 610,
    tripsCreatedThisMonth: 128,
    activeUsersMonthly: 520,
    topDestinations,
    popularActivities,
    userGrowth,
    recentUsers: users,
  };
};
