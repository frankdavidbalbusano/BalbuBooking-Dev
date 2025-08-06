import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { lazy, Suspense } from "react";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { useWebSocket } from "@/hooks/useWebSocket";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Dashboard from "@/pages/dashboard";
import ProfileNew from "@/pages/profile-new";
import BarberDetail from "@/pages/barber-detail";
import BusinessDetail from "@/pages/business-detail";
import MobileContainer from "@/components/mobile-container";
import BottomNav from "@/components/bottom-nav";

// Lazy load authentication and profile pages
const Signup = lazy(() => import("./pages/signup"));
const Login = lazy(() => import("./pages/login"));
const Register = lazy(() => import("./pages/register"));
const Welcome = lazy(() => import("./pages/welcome"));
const ProfileSetup = lazy(() => import("./pages/profile-setup"));
const EditProfile = lazy(() => import("./pages/edit-profile"));
const MyServices = lazy(() => import("./pages/my-services"));
const MyFeed = lazy(() => import("./pages/my-feed"));
const CreatePost = lazy(() => import("./pages/create-post"));
const EditPost = lazy(() => import("./pages/edit-post"));
const Search = lazy(() => import("./pages/search"));
const BookAppointment = lazy(() => import("./pages/book-appointment"));
const Availability = lazy(() => import("./pages/availability"));
const Appointments = lazy(() => import("./pages/appointments"));
const Chat = lazy(() => import("./pages/chat"));
const BarberProfile = lazy(() => import("./pages/barber-profile"));
const BusinessProfile = lazy(() => import("./pages/business-profile"));
const BusinessManagement = lazy(() => import("./pages/business-management"));
const BusinessLocations = lazy(() => import("./pages/business-locations"));
const ServicesManagement = lazy(() => import("./pages/services-management"));
const BusinessSetup = lazy(() => import("./pages/business-setup-new"));
const ChangePassword = lazy(() => import("./pages/change-password"));
const Notifications = lazy(() => import("./pages/notifications"));
const UserProfile = lazy(() => import("./pages/user-profile-new"));
const BusinessProfileEdit = lazy(() => import("./pages/business-profile-edit"));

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
          <Route path="/barber/:id" component={BarberDetail} />
          <Route path="/business/:id" component={BusinessDetail} />
          <Route path="/barber-profile/:id" component={BarberProfile} />
          <Route path="/business-profile/:id" component={BusinessProfile} />
          <Route path="/user/:userId" component={UserProfile} />
          
          {/* Protected routes - require authentication */}
          {isAuthenticated ? (
            <>
              <Route path="/profile" component={ProfileNew} />
              <Route path="/profile-new" component={ProfileNew} />
              <Route path="/profile-setup" component={ProfileSetup} />
              <Route path="/business-setup" component={BusinessSetup} />
              <Route path="/edit-profile" component={EditProfile} />
              <Route path="/change-password" component={ChangePassword} />
              <Route path="/book-appointment/:barberId?" component={BookAppointment} />
              <Route path="/availability" component={Availability} />
              <Route path="/appointments" component={Appointments} />
              <Route path="/notifications" component={Notifications} />
              <Route path="/chat" component={Chat} />
              <Route path="/chat/:conversationId" component={Chat} />
              
              {/* Dashboard and business management - only for barbers and shop owners */}
              {(user?.rol === "barbero" || user?.rol === "duenno") && (
                <>
                  <Route path="/dashboard" component={Dashboard} />
                  <Route path="/my-services" component={MyServices} />
                  <Route path="/my-feed" component={MyFeed} />
                  <Route path="/create-post" component={CreatePost} />
                  <Route path="/edit-post/:id" component={EditPost} />
                  <Route path="/business-management" component={BusinessManagement} />
                  <Route path="/business-locations" component={BusinessLocations} />
                  <Route path="/services-management" component={ServicesManagement} />
                  <Route path="/business-profile-edit" component={BusinessProfileEdit} />
                </>
              )}
            </>
          ) : null}
          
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
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <AppRouter />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
