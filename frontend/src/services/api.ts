const API_BASE = '/api';

function getAuthHeaders() {
  const token = localStorage.getItem('globetrotter_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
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
    return request<{ trips: any[] }>(`/trips${q ? '?' + q : ''}`);
  },
  getTripById: (id: string) => request<{ trip: any }>(`/trips/${id}`),
  createTrip: (body: any) => request<any>('/trips', { method: 'POST', body: JSON.stringify(body) }),
  updateTrip: (id: string, body: any) => request<any>(`/trips/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteTrip: (id: string) => request<any>(`/trips/${id}`, { method: 'DELETE' }),
  cloneTrip: (id: string) => request<any>(`/trips/${id}/clone`, { method: 'POST' }),

  // Stops
  addStop: (tripId: string, body: any) => request<any>(`/trips/${tripId}/stops`, { method: 'POST', body: JSON.stringify(body) }),
  updateStop: (id: string, body: any) => request<any>(`/stops/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteStop: (id: string) => request<any>(`/stops/${id}`, { method: 'DELETE' }),
  reorderStops: (tripId: string, stopIds: string[]) => request<any>(`/trips/${tripId}/reorder-stops`, { method: 'PUT', body: JSON.stringify({ stopIds }) }),

  // Activities
  getActivities: (params?: { category?: string; cityId?: string; search?: string; maxCost?: number }) => {
    const q = new URLSearchParams(params as any).toString();
    return request<{ activities: any[] }>(`/activities${q ? '?' + q : ''}`);
  },
  getCityActivities: (cityId: string) => request<{ activities: any[] }>(`/activities/by-city/${cityId}`),
  addActivityToStop: (stopId: string, body: any) => request<any>(`/stops/${stopId}/activities`, { method: 'POST', body: JSON.stringify(body) }),
  updateItineraryActivity: (id: string, body: any) => request<any>(`/activities/itinerary/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteItineraryActivity: (id: string) => request<any>(`/activities/itinerary/${id}`, { method: 'DELETE' }),
  reorderActivities: (stopId: string, activityIds: string[]) => request<any>(`/stops/${stopId}/reorder-activities`, { method: 'PUT', body: JSON.stringify({ activityIds }) }),

  // Cities
  getCities: (params?: { region?: string; search?: string; costIndex?: number; sortBy?: string }) => {
    const q = new URLSearchParams(params as any).toString();
    return request<{ cities: any[] }>(`/cities${q ? '?' + q : ''}`);
  },
  getCityById: (id: string) => request<{ city: any }>(`/cities/${id}`),
  toggleSaveCity: (id: string) => request<any>(`/cities/${id}/save`, { method: 'POST' }),
  getSavedCities: () => request<{ savedCities: any[] }>('/cities/saved'),

  // Budget
  getTripBudget: (tripId: string) => request<{ budget: any }>(`/budget/trips/${tripId}`),
  addExpense: (tripId: string, body: any) => request<any>(`/budget/trips/${tripId}/expenses`, { method: 'POST', body: JSON.stringify(body) }),
  deleteExpense: (id: string) => request<any>(`/budget/expenses/${id}`, { method: 'DELETE' }),

  // Sharing & Public Itineraries
  toggleShareTrip: (id: string, isPublic?: boolean) => request<any>(`/trips/${id}/share`, { method: 'POST', body: JSON.stringify({ isPublic }) }),
  getPublicTrip: (slug: string) => request<{ trip: any }>(`/public/trips/${slug}`),

  // Analytics & Admin
  getDashboardAnalytics: () => request<{ analytics: any }>('/analytics/dashboard'),
  getAdminStats: () => request<{ stats: any }>('/admin/stats'),
};
