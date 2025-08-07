import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { lazy, Suspense } from "react";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { useWebSocket } from "@/hooks/useWebSocket";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Dashboard from "@/pages/dashboard";
import ProfileNew from "@/pages/profile-new";
import BarberDetail from "@/pages/barber-detail";
import BusinessDetail from "@/pages/business-detail";
import MobileContainer from "@/components/mobile-container";
import BottomNav from "@/components/bottom-nav";
import ProtectedRoute from "@/components/protected-route";

// Lazy load authentication and profile pages
const Signup = lazy(() => import("./pages/signup"));
const Login = lazy(() => import("./pages/login"));
const Register = lazy(() => import("./pages/register"));
const Welcome = lazy(() => import("./pages/welcome"));
const ProfileSetup = lazy(() => import("./pages/profile-setup"));
const EditProfile = lazy(() => import("./pages/edit-profile"));
const MyServices = lazy(() => import("./pages/my-services"));
const MyFeed = lazy(() => import("./pages/my-feed-grid"));
const CreatePost = lazy(() => import("./pages/create-post"));
const EditPost = lazy(() => import("./pages/edit-post"));
const Search = lazy(() => import("./pages/search"));
const BookAppointment = lazy(() => import("./pages/book-appointment"));
const Availability = lazy(() => import("./pages/availability"));
const Appointments = lazy(() => import("./pages/appointments"));
const Chat = lazy(() => import("./pages/chat"));
const ChatConversation = lazy(() => import("./pages/chat-conversation"));
const BarberProfile = lazy(() => import("./pages/barber-profile"));
const BusinessProfile = lazy(() => import("./pages/business-profile"));
const BusinessManagement = lazy(() => import("./pages/business-management"));
const BusinessLocations = lazy(() => import("./pages/business-locations"));
const ServicesManagement = lazy(() => import("./pages/services-management"));
const BusinessSetupNew = lazy(() => import("./pages/business-setup-new"));
const ChangePassword = lazy(() => import("./pages/change-password"));
const Notifications = lazy(() => import("./pages/notifications"));
const UserProfile = lazy(() => import("./pages/user-profile"));
const BusinessProfileEdit = lazy(() => import("./pages/business-profile-edit"));
const SelectBarber = lazy(() => import("./pages/select-barber"));
const AddReview = lazy(() => import("./pages/add-review"));
const ScheduleConfig = lazy(() => import("./pages/schedule-config"));
const Achievements = lazy(() => import("./pages/achievements"));
const NotificationSettings = lazy(() => import("./pages/notification-settings"));
const Restrictions = lazy(() => import("./pages/restrictions"));


function AppRouter() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const { isConnected } = useWebSocket(); // Initialize WebSocket connection

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <MobileContainer>
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
          </div>
        }
      >
        <Switch>
          {/* Authentication routes - always accessible */}
          <Route path="/signup" component={Signup} />
          <Route path="/login" component={Login} />
          <Route path="/register" component={Register} />
          <Route path="/welcome" component={Welcome} />
          
          {/* Public routes - accessible to everyone */}
          <Route path="/" component={Home} />
          <Route path="/search" component={Search} />

          {/* Removed /barber/:id route - use /user/:id instead for barber profiles */}
          <Route path="/business/:id" component={BusinessDetail} />
          <Route path="/barber-profile/:id" component={BarberProfile} />
          <Route path="/business-profile/:id" component={BusinessProfile} />
          <Route path="/select-barber" component={SelectBarber} />
          <Route path="/add-review/:userId">
            <ProtectedRoute>
              <AddReview />
            </ProtectedRoute>
          </Route>
          <Route path="/schedule-config">
            <ProtectedRoute requiredRoles={["barbero", "duenno"]}>
              <ScheduleConfig />
            </ProtectedRoute>
          </Route>
          
          {/* Protected routes - require authentication */}
          <Route path="/user/:userId">
            <ProtectedRoute>
              <UserProfile />
            </ProtectedRoute>
          </Route>
          <Route path="/profile">
            <ProtectedRoute>
              <ProfileNew />
            </ProtectedRoute>
          </Route>
          <Route path="/achievements">
            <ProtectedRoute>
              <Achievements />
            </ProtectedRoute>
          </Route>
          <Route path="/restrictions">
            <ProtectedRoute>
              <Restrictions />
            </ProtectedRoute>
          </Route>
          <Route path="/profile-new">
            <ProtectedRoute>
              <ProfileNew />
            </ProtectedRoute>
          </Route>
          <Route path="/profile-setup">
            <ProtectedRoute>
              <ProfileSetup />
            </ProtectedRoute>
          </Route>
          <Route path="/business-setup">
            <ProtectedRoute allowBusinessSetup={true}>
              <BusinessSetupNew />
            </ProtectedRoute>
          </Route>
          <Route path="/business-setup-new">
            <ProtectedRoute allowBusinessSetup={true}>
              <BusinessSetupNew />
            </ProtectedRoute>
          </Route>
          <Route path="/edit-profile">
            <ProtectedRoute>
              <EditProfile />
            </ProtectedRoute>
          </Route>
          <Route path="/change-password">
            <ProtectedRoute>
              <ChangePassword />
            </ProtectedRoute>
          </Route>
          <Route path="/book-appointment/:userId">
            <ProtectedRoute>
              <BookAppointment />
            </ProtectedRoute>
          </Route>
          <Route path="/availability">
            <ProtectedRoute>
              <Availability />
            </ProtectedRoute>
          </Route>
          <Route path="/appointments">
            <ProtectedRoute>
              <Appointments />
            </ProtectedRoute>
          </Route>
          <Route path="/notifications">
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          </Route>
          <Route path="/chat">
            <ProtectedRoute>
              <Chat />
            </ProtectedRoute>
          </Route>
          <Route path="/chat/:userId">
            <ProtectedRoute>
              <ChatConversation />
            </ProtectedRoute>
          </Route>

          
          {/* Dashboard and business management - only for barbers and shop owners */}
          <Route path="/dashboard">
            <ProtectedRoute requiredRoles={["barbero", "duenno"]}>
              <Dashboard />
            </ProtectedRoute>
          </Route>
          <Route path="/my-services">
            <ProtectedRoute requiredRoles={["barbero", "duenno"]}>
              <MyServices />
            </ProtectedRoute>
          </Route>
          <Route path="/my-feed">
            <ProtectedRoute requiredRoles={["barbero", "duenno"]}>
              <MyFeed />
            </ProtectedRoute>
          </Route>
          <Route path="/create-post">
            <ProtectedRoute requiredRoles={["barbero", "duenno"]}>
              <CreatePost />
            </ProtectedRoute>
          </Route>
          <Route path="/edit-post/:id">
            <ProtectedRoute requiredRoles={["barbero", "duenno"]}>
              <EditPost />
            </ProtectedRoute>
          </Route>
          <Route path="/business-management">
            <ProtectedRoute requiredRoles={["barbero", "duenno"]}>
              <BusinessManagement />
            </ProtectedRoute>
          </Route>
          <Route path="/business-locations">
            <ProtectedRoute requiredRoles={["barbero", "duenno"]}>
              <BusinessLocations />
            </ProtectedRoute>
          </Route>
          <Route path="/services-management">
            <ProtectedRoute requiredRoles={["barbero", "duenno"]}>
              <ServicesManagement />
            </ProtectedRoute>
          </Route>
          <Route path="/business-profile-edit">
            <ProtectedRoute requiredRoles={["barbero", "duenno"]}>
              <BusinessProfileEdit />
            </ProtectedRoute>
          </Route>
          
          <Route path="/notification-settings">
            <ProtectedRoute>
              <NotificationSettings />
            </ProtectedRoute>
          </Route>
          
          <Route component={NotFound} />
        </Switch>
      </Suspense>
      <BottomNav />
    </MobileContainer>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <TooltipProvider>
              <Toaster />
              <AppRouter />
            </TooltipProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
