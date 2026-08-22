import React, { createContext, useContext, useState, useEffect } from 'react';
import { Trip, City, AppNotification, WishlistItem, ThemeMode } from '../types';
import { getTrips, getTripById, getWishlist, toggleWishlistItem, getStoredTheme, setStoredTheme } from '../services/db';
import { MOCK_NOTIFICATIONS } from '../services/mockData';
import { useAuth } from './AuthContext';

export type ActiveTab =
  | 'landing'
  | 'dashboard'
  | 'explore'
  | 'map'
  | 'my-trips'
  | 'create-trip'
  | 'itinerary-builder'
  | 'itinerary-view'
  | 'budget'
  | 'calendar'
  | 'today'
  | 'wishlist'
  | 'shared'
  | 'story'
  | 'profile'
  | 'admin';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface TripContextType {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  trips: Trip[];
  selectedTrip: Trip | null;
  setSelectedTripId: (id: string | null) => void;
  refreshTrips: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isGlobalSearchOpen: boolean;
  setIsGlobalSearchOpen: (open: boolean) => void;
  notifications: AppNotification[];
  unreadNotificationCount: number;
  markNotificationRead: (id: string) => void;
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  removeToast: (id: string) => void;
  openActivityModalForCity: City | null;
  setOpenActivityModalForCity: (city: City | null) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  wishlist: WishlistItem[];
  toggleWishlist: (item: any, type: 'city' | 'activity' | 'hidden_gem') => void;
  themeMode: ThemeMode;
  toggleTheme: () => void;
}

const TripContext = createContext<TripContextType | undefined>(undefined);

export const TripProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<ActiveTab>('landing');
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedTripId, setSelectedTripIdState] = useState<string | null>(null);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>(MOCK_NOTIFICATIONS);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [openActivityModalForCity, setOpenActivityModalForCity] = useState<City | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [wishlist, setWishlist] = useState<WishlistItem[]>(getWishlist());
  const [themeMode, setThemeMode] = useState<ThemeMode>(getStoredTheme());

  const refreshTrips = () => {
    const list = getTrips(user?.id);
    setTrips(list);
    if (selectedTripId) {
      const updatedSelected = getTripById(selectedTripId) || list[0] || null;
      setSelectedTrip(updatedSelected);
    } else if (list.length > 0) {
      setSelectedTrip(list[0]);
      setSelectedTripIdState(list[0].id);
    }
  };

  useEffect(() => {
    refreshTrips();
    setWishlist(getWishlist());
  }, [user?.id]);

  useEffect(() => {
    if (selectedTripId) {
      const found = getTripById(selectedTripId);
      if (found) {
        setSelectedTrip(found);
      }
    }
  }, [selectedTripId]);

  const setSelectedTripId = (id: string | null) => {
    setSelectedTripIdState(id);
    if (id) {
      const found = getTripById(id);
      setSelectedTrip(found || null);
    } else {
      setSelectedTrip(null);
    }
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const showToast = (message: string, type: 'success' | 'info' | 'warning' | 'error' = 'success') => {
    const id = `toast-${Date.now()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleWishlist = (item: any, type: 'city' | 'activity' | 'hidden_gem') => {
    const updated = toggleWishlistItem(item, type);
    setWishlist(updated);
    const added = updated.some((w) => w.item.id === item.id);
    showToast(added ? 'Saved to Wishlist!' : 'Removed from Wishlist', added ? 'success' : 'info');
  };

  const toggleTheme = () => {
    const nextTheme: ThemeMode = themeMode === 'dark' ? 'light' : 'dark';
    setThemeMode(nextTheme);
    setStoredTheme(nextTheme);
  };

  const unreadNotificationCount = notifications.filter((n) => !n.read).length;

  return (
    <TripContext.Provider
      value={{
        activeTab,
        setActiveTab,
        trips,
        selectedTrip,
        setSelectedTripId,
        refreshTrips,
        searchQuery,
        setSearchQuery,
        isGlobalSearchOpen,
        setIsGlobalSearchOpen,
        notifications,
        unreadNotificationCount,
        markNotificationRead,
        toasts,
        showToast,
        removeToast,
        openActivityModalForCity,
        setOpenActivityModalForCity,
        isAuthModalOpen,
        setIsAuthModalOpen,
        wishlist,
        toggleWishlist,
        themeMode,
        toggleTheme,
      }}
    >
      {children}
    </TripContext.Provider>
  );
};

export const useTripContext = () => {
  const context = useContext(TripContext);
  if (!context) {
    throw new Error('useTripContext must be used within a TripProvider');
  }
  return context;
};
