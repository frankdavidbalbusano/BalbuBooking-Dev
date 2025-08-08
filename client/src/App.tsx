import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./hooks/useAuth";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "./components/ui/toaster";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import { useCapacitor } from "./hooks/useCapacitor";

// Import pages
import Home from "./pages/home";
import Login from "./pages/login";
import Register from "./pages/register";
import Profile from "./pages/profile";
import Dashboard from "./pages/dashboard";
import Appointments from "./pages/appointments";
import Search from "./pages/search";
import Chat from "./pages/chat";
import ChatConversation from "./pages/chat-conversation";
import BookAppointment from "./pages/book-appointment";
import UserProfile from "./pages/user-profile";
import UserProfileNew from "./pages/user-profile-new";
import EditProfile from "./pages/edit-profile";
import BusinessSetup from "./pages/business-setup";
import BusinessSetupNew from "./pages/business-setup-new";
import BusinessProfile from "./pages/business-profile";
import BusinessDetail from "./pages/business-detail";
import BusinessProfileEdit from "./pages/business-profile-edit";
import BusinessManagement from "./pages/business-management";
import ServicesManagement from "./pages/services-management";
import MyServices from "./pages/my-services";
import SelectBarber from "./pages/select-barber";
import BarberDetail from "./pages/barber-detail";
import BarberProfile from "./pages/barber-profile";
import ScheduleConfig from "./pages/schedule-config";
import Availability from "./pages/availability";
import ProfileSetup from "./pages/profile-setup";
import CreatePost from "./pages/create-post";
import EditPost from "./pages/edit-post";
import MyFeed from "./pages/my-feed";
import Notifications from "./pages/notifications";
import NotificationSettings from "./pages/notification-settings";
import Favorites from "./pages/favorites";
import Achievements from "./pages/achievements";
import AddReview from "./pages/add-review";
import ChangePassword from "./pages/change-password";
import NotFound from "./pages/not-found";
import Welcome from "./pages/welcome";
import Signup from "./pages/signup";
import BusinessLocations from "./pages/business-locations";
import Restrictions from "./pages/restrictions";

// Import components
import BottomNavigation from "./components/bottom-navigation";
import MobileContainer from "./components/mobile-container";
import { MobileOptimization } from "./components/mobile-optimization";
import ProtectedRoute from "./components/protected-route";

// Create a client with better error handling
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
    mutations: {
      retry: 1,
    },
  },
});

// Error Boundary Component
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('React Error Boundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center min-h-screen p-4">
          <div className="text-center">
            <h2 className="text-xl font-bold mb-2">Algo salió mal</h2>
            <p className="text-gray-600 mb-4">La aplicación encontró un error inesperado</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-blue-500 text-white px-4 py-2 rounded"
            >
              Recargar aplicación
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function AppContent() {
  const capacitorInfo = useCapacitor();

  useEffect(() => {
    if (!capacitorInfo.isLoading) {
      console.log('✅ Capacitor initialized:', capacitorInfo);
    }
  }, [capacitorInfo]);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <Router>
              <div className="App">
                <MobileContainer>
                  <Routes>
                    {/* Public routes */}
                    <Route path="/welcome" element={<Welcome />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/signup" element={<Signup />} />
                    
                    {/* Protected routes */}
                    <Route path="/" element={
                      <ProtectedRoute>
                        <Home />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/profile" element={
                      <ProtectedRoute>
                        <Profile />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/dashboard" element={
                      <ProtectedRoute>
                        <Dashboard />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/appointments" element={
                      <ProtectedRoute>
                        <Appointments />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/search" element={
                      <ProtectedRoute>
                        <Search />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/chat" element={
                      <ProtectedRoute>
                        <Chat />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/chat/:userId" element={
                      <ProtectedRoute>
                        <ChatConversation />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/book/:barberId" element={
                      <ProtectedRoute>
                        <BookAppointment />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/user/:userId" element={
                      <ProtectedRoute>
                        <UserProfileNew />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/edit-profile" element={
                      <ProtectedRoute>
                        <EditProfile />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/business-setup" element={
                      <ProtectedRoute>
                        <BusinessSetupNew />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/business/:businessId" element={
                      <ProtectedRoute>
                        <BusinessDetail />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/business-profile-edit" element={
                      <ProtectedRoute>
                        <BusinessProfileEdit />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/business-management" element={
                      <ProtectedRoute>
                        <BusinessManagement />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/services-management" element={
                      <ProtectedRoute>
                        <ServicesManagement />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/my-services" element={
                      <ProtectedRoute>
                        <MyServices />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/select-barber/:businessId" element={
                      <ProtectedRoute>
                        <SelectBarber />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/barber/:barberId" element={
                      <ProtectedRoute>
                        <BarberDetail />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/schedule-config" element={
                      <ProtectedRoute>
                        <ScheduleConfig />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/availability" element={
                      <ProtectedRoute>
                        <Availability />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/profile-setup" element={
                      <ProtectedRoute>
                        <ProfileSetup />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/create-post" element={
                      <ProtectedRoute>
                        <CreatePost />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/edit-post/:postId" element={
                      <ProtectedRoute>
                        <EditPost />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/my-feed" element={
                      <ProtectedRoute>
                        <MyFeed />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/notifications" element={
                      <ProtectedRoute>
                        <Notifications />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/notification-settings" element={
                      <ProtectedRoute>
                        <NotificationSettings />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/favorites" element={
                      <ProtectedRoute>
                        <Favorites />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/achievements" element={
                      <ProtectedRoute>
                        <Achievements />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/add-review/:appointmentId" element={
                      <ProtectedRoute>
                        <AddReview />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/change-password" element={
                      <ProtectedRoute>
                        <ChangePassword />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/business-locations" element={
                      <ProtectedRoute>
                        <BusinessLocations />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/restrictions" element={
                      <ProtectedRoute>
                        <Restrictions />
                      </ProtectedRoute>
                    } />
                    
                    {/* Catch all route */}
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                  
                  <BottomNavigation />
                </MobileContainer>
                
                <Toaster />
              </div>
            </Router>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MobileOptimization>
            <AppContent />
          </MobileOptimization>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}