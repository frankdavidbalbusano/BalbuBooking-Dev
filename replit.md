# Barbería Booking Platform

## Overview

This is a comprehensive barbershop booking platform connecting clients with barbers and barbershop owners. It supports three distinct user roles: clients (booking services), independent barbers (managing their business), and barbershop owners (managing multiple locations and inviting barbers). Key capabilities include appointment management, service listings, reviews, social content (posts), and business analytics. The platform is designed for production use, with real data persistence, authentication, and comprehensive business and booking functionalities. Its business vision is to provide a robust, scalable solution for the barbershop industry, offering an intuitive experience for all stakeholders.

## User Preferences

Preferred communication style: Simple, everyday language.
UI Requirements: No simulated phone system elements (status bars, home indicators, etc.) - the real phone will show its own system UI.
Design System: Instagram-style premium mobile design with exact glassmorphism specifications, floating navigation with auto-hide, dark theme with premium gradients.

## Premium Design System Specifications

### CSS Variables (Exact)
```css
--premium-gradient: linear-gradient(135deg, rgb(17, 24, 39) 0%, rgb(31, 41, 55) 50%, rgb(0, 0, 0) 100%);
--glass-card: rgba(255, 255, 255, 0.1);
--glass-border: rgba(255, 255, 255, 0.2);
--instagram-post-bg-dark: rgba(255, 255, 255, 0.05);
--bg-primary: #0a0d12;
--text-primary: #f8fafc;
--accent-blue: #3b82f6;
```

### Navigation Behavior (Exact)
- Position: `fixed bottom-4 left-1/2 transform -translate-x-1/2 z-[9999]`
- Auto-hide on scroll down: `translate-y-full opacity-0`
- Show on scroll up: `translate-y-0 opacity-100`
- Scale: `scale-85` default, hover `scale-110`
- Background: `rgba(255, 255, 255, 0.95)` with `backdrop-filter: blur(20px)`
- Items: Home, Appointments, Dashboard, Chat (with badge), Profile
- Responsive: 3 items (no auth) → 5 items (auth), adaptive sizing

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite
- **Routing**: Wouter
- **UI Components**: Shadcn/UI (on Radix UI)
- **Styling**: Tailwind CSS with CSS variables + Premium Design System
- **State Management**: TanStack Query (React Query)
- **Design**: Instagram-style mobile-first with glassmorphism
- **Navigation**: Floating bottom nav with auto-hide, responsive 3-5 items
- **Theme**: Dark premium gradient with exact color variables
- **Interactions**: Pull-to-refresh, infinite scroll, touch optimized

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **API Design**: RESTful

### Data Storage Solutions
- **Primary Database**: PostgreSQL hosted on Neon
- **ORM**: Drizzle ORM with schema-first approach
- **Migrations**: Drizzle Kit

### Authentication and Authorization
- **System**: Real user registration and login (email-based)
- **Access Control**: Three user roles (cliente, barbero, duenno)
- **Session Management**: Secure session-based authentication
- **User Registration**: Complete flow with form validation and role selection
- **Business Association**: Barbers linked to businesses via invitation
- **Protection**: `ProtectedRoute` component for authentication and role-based access control with automatic redirects

### Database Schema Design
Comprehensive relational schema including:
- **Users**: Core user data and authentication with roles
- **Businesses**: Barbershop/salon information
- **Services**: Service offerings tied to businesses
- **Barbers**: Profile extension for barbers
- **Appointments**: Booking system with status tracking
- **Posts**: Social content for barbers and owners
- **Reviews**: Customer feedback
- **Follows**: Social following system

### Core Features Architecture

#### Recent Updates (August 2025)
- **Profile Redesign**: Applied glassmorphism design with barbershop background images for barbers/owners
- **Corner Edit Icon**: Repositioned edit button to top-right corner for better UX  
- **Enhanced Stats**: Added real followers/following counts with proper data fetching
- **Design Consistency**: Red gradient buttons for primary actions, glass-card styling throughout
- **Icon Integration**: Added contextual icons for all profile sections
- **Performance Optimization**: Complete optimization with verbose logging removed from all components and service worker, search debouncing (300ms), WebSocket queries optimized, component memoization enhanced, production console logs cleaned, polling intervals reduced (60s), and auto-reconnection WebSocket logic implemented for better resilience and performance
- **UI/UX Improvements (Aug 12, 2025)**: Fixed duplicate edit profile icons by removing the one from business background image, improved responsive design in business-management page for schedule switches that were overlapping elements, shortened save button text from "GUARDAR TODOS LOS CAMBIOS" to "GUARDAR" for better mobile display
- **Instagram-Style Posts Grid**: Integrated PostsGrid component in Dashboard (6 posts max) and Profile pages (9 posts max) with thumbnail view, create button functionality, and direct editing access for barbers/owners
- **Moderation System**: Complete implementation with modal tabs (Bloqueados, Ocultos, Reportados), red moderation button in profile, undo functionality, and cache invalidation after user actions
- **Profile Enhancement (Aug 12, 2025)**: Added "Acerca de" and "Especialidades" fields to user profiles - available in signup (optional for barberos/dueños), edit profile, and profile display. Includes full CRUD functionality for specialties with 10-item limit and Enter/button adding. Fixed registration redirect to properly send barberos/dueños to /business-setup.
- **Chat Logic Confirmed**: Chat creation occurs ONLY after appointment confirmation (automatic if autoConfirmBookings: true, or manual confirmation by barber) - USER REPEATEDLY CONFIRMED THIS UNDERSTANDING
- **Critical Security Fix (Aug 8, 2025)**: Fixed appointment button visibility logic in both appointments.tsx and calendar-timeline.tsx - confirm/reject buttons now ONLY appear when userRole === 'barber', preventing clients from accessing barber-only actions. Also corrected confirmed appointment colors to green across all components.
- **Booking Flow Redesign (Aug 8, 2025)**: Implemented new consecutive slots logic - users must select services FIRST, then system calculates and shows only available time slots that can accommodate the complete service duration. For 45-min services, system requires 2 consecutive 30-min slots. Fixed frontend-backend data mismatch by using both total_duration (DB) and totalDuration (API) formats. Added comprehensive logging for slot calculations and debugging.
- **Timezone Fix Complete (Aug 8, 2025)**: Resolved critical timezone offset issue causing appointments to be booked one day later than selected. Created getLocalDateString() helper function to replace all toISOString().split('T')[0] patterns that were causing UTC conversion. Fixed 6 specific instances in book-appointment.tsx (lines 245, 348, 453, 581, 582, 607). Appointments now save to exact selected dates without timezone displacement.
- **Mobile App Conversion Complete (Aug 8, 2025)**: Successfully converted BalbuConnect PWA to native mobile applications using Capacitor. Configured iOS and Android platforms with 11 plugins (Camera, Geolocation, Haptics, Keyboard, Network, Push Notifications, Splash Screen, Status Bar, Filesystem, Device, App). Implemented mobile optimizations including haptic feedback, safe areas, network detection, and platform-specific UI adaptations. Fixed all console errors by adding proper 'enabled' conditions to TanStack Query hooks. Created mobile-specific components for enhanced touch interface and performance.
- **Premium Mobile Design System (Aug 8, 2025)**: Implemented exact Instagram-style design system with glassmorphism navigation, floating bottom menu with auto-hide on scroll, premium gradients (`--premium-gradient`), dark theme with exact color variables, pull-to-refresh functionality, infinite scroll, timeline-based appointment calendar, and responsive navigation (3-5 items). All styling follows exact specifications with backdrop-blur, rounded-full buttons, and scale transforms.

#### Multi-Role User System
- **Cliente**: Search, book services, leave reviews, follow barbers.
- **Barbero**: Manages own business, services, appointments.
- **Duenno**: Owns multiple businesses, invites barbers.

#### Real-Time Search and Discovery
- **Search**: Dynamic functionality for barbershops and barbers.
- **Location-Based**: "Cerca de mi" using geolocation.
- **Real-Time Updates**: WebSocket integration for live data changes.
- **Filtering**: Multi-type search (all, businesses, barbers).

#### Appointment Management
- **Workflow**: `pendiente` → `confirmada` → `completada/cancelada`.
- **Booking**: Service-specific with duration/pricing, barber availability via JSON scheduling.
- **Enhancements**: Optional notes field (200 char), confirmation dialogs.
- **Notifications**: Automatic notification creation with SMS integration.
- **Chat Creation**: Chat is ONLY created after appointment confirmation (automatic if autoConfirmBookings: true, or manual confirmation).
- **Timeline UI**: Active appointments (during service time) show green background with animated "EN CURSO" badge, automatically updating every minute.
- **Real-Time Dial**: Moving red dial indicator shows current time position on timeline, updating live every minute with precise positioning.

#### Social Features
- **Content**: Post creation/sharing by barbers/owners.
- **Feedback**: Review and rating system.
- **Connections**: Following system for barber-client relationships.
- **Moderation**: Apple-compliant hide/report/block.
- **Real-Time**: Updates for likes, follows, comments.
- **Likes**: Instagram-style instant likes with optimistic updates and animations.
- **Feed**: Pull-to-refresh functionality.
- **Comments**: Instagram-style comments panel with slide-up animation, swipe-to-close, and hidden navigation.
- **UI Consistency**: All submit buttons use red color scheme (bg-red-600/hover:bg-red-700) for brand consistency.

#### Business Management
- **Suite**: Dedicated pages for Business Management (info, hours, services), Business Locations (multi-location), and Services Management (CRUD).
- **Profile Editing**: Full CRUD for business profiles (barbero/duenno roles).
- **Analytics**: Real-time business metrics (revenue, clients, appointments) derived from actual data.

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React, React DOM, TypeScript.
- **Build Tools**: Vite.
- **Routing**: Wouter.
- **HTTP Client**: Native fetch API via TanStack Query.

### UI and Styling Dependencies
- **Component Library**: Radix UI.
- **Styling**: Tailwind CSS.
- **Icons**: Lucide React.
- **Form Handling**: React Hook Form with Zod.

### Backend Dependencies
- **Web Framework**: Express.js.
- **Database**: Neon Database (serverless PostgreSQL), Drizzle ORM.
- **Real-time**: WebSocket integration for live updates.

### File Upload and Storage
- **Cloud Storage**: Google Cloud Storage.
- **File Upload**: Uppy.js (with AWS S3 support).

### Payment Processing
- **Payment Gateway**: Stripe (React Stripe.js).