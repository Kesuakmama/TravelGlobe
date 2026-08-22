import React from 'react';
import { AuthProvider } from './context/AuthContext';
import { TripProvider, useTripContext } from './context/TripContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { MobileNav } from './components/layout/MobileNav';
import { AuthModal } from './components/auth/AuthModal';
import { ToastContainer } from './components/common/ToastContainer';
import { ActivitySearchModal } from './components/views/ActivitySearchModal';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';

// Views
import { LandingView } from './components/views/LandingView';
import { DashboardView } from './components/views/DashboardView';
import { MyTripsView } from './components/views/MyTripsView';
import { CreateTripWizard } from './components/views/CreateTripWizard';
import { CityExploreView } from './components/views/CityExploreView';
import { InteractiveMapView } from './components/views/InteractiveMapView';
import { ItineraryBuilderView } from './components/views/ItineraryBuilderView';
import { ItineraryView } from './components/views/ItineraryView';
import { BudgetDashboardView } from './components/views/BudgetDashboardView';
import { CalendarView } from './components/views/CalendarView';
import { TodayCompanionView } from './components/views/TodayCompanionView';
import { WishlistView } from './components/views/WishlistView';
import { PublicTripView } from './components/views/PublicTripView';
import { TravelStoryView } from './components/views/TravelStoryView';
import { ProfileSettingsView } from './components/views/ProfileSettingsView';
import { AdminAnalyticsView } from './components/views/AdminAnalyticsView';

const MainContent: React.FC = () => {
  const { activeTab } = useTripContext();

  return (
    <main className="flex-1 min-w-0 p-4 lg:p-8 overflow-y-auto">
      {activeTab === 'landing' && <LandingView />}
      {activeTab === 'dashboard' && <DashboardView />}
      {activeTab === 'my-trips' && <MyTripsView />}
      {activeTab === 'create-trip' && <CreateTripWizard />}
      {activeTab === 'explore' && <CityExploreView />}
      {activeTab === 'map' && <InteractiveMapView />}
      {activeTab === 'itinerary-builder' && <ItineraryBuilderView />}
      {activeTab === 'itinerary-view' && <ItineraryView />}
      {activeTab === 'budget' && <BudgetDashboardView />}
      {activeTab === 'calendar' && <CalendarView />}
      {activeTab === 'today' && <TodayCompanionView />}
      {activeTab === 'wishlist' && <WishlistView />}
      {activeTab === 'shared' && <PublicTripView />}
      {activeTab === 'story' && <TravelStoryView />}
      {activeTab === 'profile' && <ProfileSettingsView />}
      {activeTab === 'admin' && <AdminAnalyticsView />}
    </main>
  );
};

export const AppContent: React.FC = () => {
  const { themeMode } = useTripContext();

  return (
    <div className={`min-h-screen ${themeMode === 'light' ? 'bg-slate-100 text-slate-900' : 'bg-slate-900 text-slate-100'} flex flex-col lg:flex-row antialiased font-sans transition-colors duration-300`}>
      {/* Sidebar for Desktop */}
      <Sidebar />

      {/* Main App Workspace */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Header Top Bar */}
        <Header />

        {/* Mobile Layout Header & Bottom Bar */}
        <MobileNav />

        {/* View Content */}
        <MainContent />
      </div>

      {/* Overlays & Notifications */}
      <AuthModal />
      <ActivitySearchModal />
      <GlobalSearchModal />
      <ToastContainer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <TripProvider>
        <AppContent />
      </TripProvider>
    </AuthProvider>
  );
};

export default App;
