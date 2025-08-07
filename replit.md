# Barbería Booking Platform

## Overview

This is a comprehensive barbershop booking platform that connects clients with barbers and barbershop owners. The application serves three distinct user roles: clients who can search and book services, independent barbers who manage their own business, and barbershop owners who can manage multiple locations and invite barbers to work with them. The platform includes features for appointment management, service listings, reviews, posts/social content, and business analytics.

**PRODUCTION TRANSITION**: As of August 5, 2025, the application has been fully converted from mock/demo data to real production data. All user authentication is now real - users must register new accounts via the registration system instead of using pre-populated demo accounts.

**BUSINESS REGISTRATION UPDATE**: As of August 5, 2025, the business registration system has been enhanced:
- Business phone is now optional (only personal phone is mandatory)
- Barbershops can offer both physical location AND home services simultaneously (not either/or)
- Physical location with address is always required as the base
- Home service is an additional toggle option with radius coverage
- Search now filters between "Físicos" and "a Domicilio" services
- Role-based posting restrictions: only barbers and business owners can create posts

**PRODUCTION-READY STATUS**: As of August 6, 2025, application fully optimized and ready for deployment:
- **DATABASE CONNECTIVITY RESTORED**: PostgreSQL connection fully operational with real data persistence
- **AUTHENTICATION SYSTEM WORKING**: User registration, login, and session management functioning perfectly with automatic redirect protection for secured pages
- **BUSINESS MANAGEMENT OPERATIONAL**: Business creation, editing, and listing working with real database integration
- **SEARCH SYSTEM FUNCTIONAL**: Business discovery and search working with real-time updates via WebSocket
- **SERVICES ARCHITECTURE FINALIZED**: Services belong directly to USERs (barberos), with businesses inheriting them for display. Schema updated with userId column for direct user-service association
- **BOOKING SYSTEM FULLY OPERATIONAL**: Appointment booking confirmed working with real user services, proper userId to barberId conversion, availability checking, and real-time WebSocket updates
- **NOTIFICATIONS SYSTEM ENHANCED**: Modern notification design with real-time updates, confirmation dialogs for appointment actions, optional notes field in booking form (200 char limit), and localStorage session consistency
- **DASHBOARD REAL DATA INTEGRATION**: Completely replaced mock data with authentic calculations from real appointments, posts, and user activity. Dynamic statistics calculation with real revenue, client counts, and appointment metrics
- **PROFILE FOLLOWERS/FOLLOWING COUNTERS**: Implemented real follower/following counts using actual query data instead of mock counters, with functional modals displaying user lists and quick unfollow/remove follower actions
- **NAVIGATION UX IMPROVEMENT**: Removed Search tab from bottom navigation and integrated search as "Buscar" button in Home header, replacing "Nearby" for cleaner navigation flow
- **DYNAMIC HEADER SYSTEM**: Implemented smart header that shows current page title (Balbu Community, Dashboard, Citas, Profile, Chats) with scroll hide/show behavior for optimal mobile UX
- **BOTTOM NAVIGATION ENHANCEMENT**: Implemented animated tab indicators with icon scaling effects (scale-110) for active tabs, providing modern visual feedback and improved user experience
- **PROFILE PHOTO IN HEADER**: Added user profile photo display in top navigation header with click navigation to profile page
- **FOLLOWERS/FOLLOWING SYSTEM ENHANCED**: Complete followers/following management with modal views, real-time counters, quick unfollow/remove follower functionality, and proper avatar display throughout the interface
- **MODERN CHAT SYSTEM IMPLEMENTED**: Complete messaging system with Messages and Solicitudes sections, follower-based direct messaging, follow-based request system, modern UI with avatars and real-time status indicators
- **CRITICAL FIXES APPLIED**: Like heart icon now fills red correctly with instant feedback like Instagram, optimistic updates for immediate UI response, improved image handling, business profile editing fully functional
- **POST DELETION FIXED**: Resolved foreign key constraint violations by implementing proper cascading deletes for post likes and comments
- **MOCK DATA ELIMINATED**: Completely removed all mock/test data from database and frontend, ensuring clean production environment
- **BUILD VERIFICATION PASSED**: Application builds successfully with optimized assets ready for deployment
- **DATABASE CLEANED**: All test posts, fake users, and mock data removed - only authentic user data remains
- **PRODUCTION DEPLOYMENT READY**: All systems operational, no mock data, clean database, successful build verification
- **DARK MODE DISABLED**: Dark mode functionality temporarily disabled per user request - application now runs only in light mode with toggle disabled in profile settings
- **ENHANCED BOOKING SYSTEM**: Improved appointment booking with proper time slot management - booked hours now display in gray with diagonal lines, color legend shows available (blue) vs reserved (gray with lines) time slots, system correctly calculates service duration to block appropriate time slots, booking starts from current day and time instead of tomorrow
- **CHAT COUNTER SYSTEM PERFECTED**: Fixed message counter duplication issue - implemented message deduplication system preventing +2 increments, enforced JSON response format to eliminate array/object conflicts, added unique event IDs for WebSocket messages, disabled caching completely for real-time accuracy, counter now increments exactly +1 per new message from other users
- **CHAT RELATIONSHIPS SYSTEM COMPLETED**: Implemented persistent chat relationships that survive conversation deletions, modal now correctly shows "Directo" vs "Solicitud" status based on established relationships, users with accepted conversations can message directly without repeated requests, automatic relationship creation when chat requests are accepted, relationships sorted with direct access users appearing first in new chat modal

## User Preferences

Preferred communication style: Simple, everyday language.
UI Requirements: No simulated phone system elements (status bars, home indicators, etc.) - the real phone will show its own system UI.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Shadcn/UI component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Mobile-First Design**: Responsive design with dedicated mobile container component and optimized bottom navigation
- **Navigation Optimization**: Search functionality moved from bottom tab to Home header button for improved UX

### Backend Architecture
- **Runtime**: Node.js with Express.js web framework
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **API Design**: RESTful API structure with dedicated routes for each entity

### Data Storage Solutions
- **Primary Database**: PostgreSQL hosted on Neon (serverless)
- **ORM**: Drizzle ORM with schema-first approach
- **Migrations**: Drizzle Kit for database schema management
- **Connection Pooling**: Built-in connection pooling via Neon's serverless driver

### Authentication and Authorization
- **Production Authentication**: Real user registration and login system using email-based authentication
- **Role-Based Access Control**: Three distinct user roles (cliente, barbero, duenno)
- **Session Management**: Secure session-based authentication with automatic session cleanup
- **User Registration**: Complete registration flow with form validation and role selection
- **Business Association**: Barbers can be associated with businesses through invitation system
- **Protected Routes**: Automatic redirect system for unauthorized access - users are redirected to login with informative messages
- **Route Protection**: ProtectedRoute component handles authentication checks and role-based access control

### Database Schema Design
The application uses a comprehensive relational schema with the following key entities:

- **Users**: Core user authentication and profile data with role-based differentiation
- **Businesses**: Barbershop/salon information owned by users with "duenno" role
- **Services**: Service offerings tied to specific businesses with pricing and duration
- **Barbers**: Profile extension for users working as barbers, linked to businesses
- **Appointments**: Booking system with status tracking and service association
- **Posts**: Social content system for barbers and business owners to share updates
- **Reviews**: Customer feedback system tied to completed appointments
- **Follows**: Social following system between users

### Core Features Architecture

#### Multi-Role User System
- **Cliente (Client)**: Can search, book services, leave reviews, and follow barbers
- **Barbero (Independent Barber)**: Manages their own business, services, and appointments
- **Duenno (Shop Owner)**: Can own multiple businesses and invite barbers to work with them

#### Real-Time Search and Discovery
- **Dynamic Search System**: Comprehensive search functionality for barbershops and barbers using real database data
- **Location-Based Discovery**: "Cerca de mi" functionality using geolocation for nearby business discovery
- **Real-Time Updates**: WebSocket integration for live updates when barbershops or barbers modify their information
- **Search Filtering**: Multi-type search (all, businesses, barbers) with real-time result updates
- **Authentic Data Integration**: Complete transition from mock data to real database connections for all search results

#### Appointment Management
- Status-based workflow: pendiente → confirmada → completada/cancelada
- Service-specific booking with duration and pricing
- Barber availability management through JSON-based scheduling
- **Enhanced Booking Experience**: Optional notes field (200 character limit) for personalized client requests
- **Confirmation System**: User-friendly dialogs for appointment confirmation/cancellation with success alerts
- **Real-time Notifications**: Automatic notification creation for appointment state changes with SMS integration

#### Social Features
- Post creation and sharing system for barbers and shop owners
- Review and rating system for completed services
- Following system to build barber-client relationships
- Apple-compliant moderation system with hide/report/block functionality
- Real-time updates for social interactions (likes, follows, comments)
- **Enhanced Like System**: Instagram-style instant like system with optimistic updates, filled red heart with scale animation for liked posts, immediate counter updates, and real-time state synchronization
- **Pull-to-Refresh Feed**: Instagram-style pull-to-refresh functionality with visual indicators and smooth touch gestures

#### Business Management
- **Complete business management suite** with three dedicated pages:
  - **Business Management**: Edit business information, contact details, working hours, and service options
  - **Business Locations**: Multi-location support for business owners to manage multiple barbershops
  - **Services Management**: Full CRUD operations for services with pricing, duration, and active/inactive status
- **Business Profile Editing**: Full CRUD functionality for business profile with save/cancel controls (barbero/duenno roles only)
- Service catalog management with detailed pricing and duration settings
- Staff management and barber invitation system
- Location-based business operations for enterprise clients
- **Dashboard Analytics**: Real-time business metrics calculated from actual appointment data, revenue tracking, and client statistics
- **Authentic Data Display**: All business statistics derived from real database queries rather than mock data

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React, React DOM, TypeScript support
- **Build Tools**: Vite with React plugin and TypeScript configuration
- **Routing**: Wouter for lightweight routing
- **HTTP Client**: Native fetch API with TanStack Query wrapper

### UI and Styling Dependencies
- **Component Library**: Radix UI primitives for accessible components
- **Styling**: Tailwind CSS with PostCSS processing
- **Icons**: Lucide React for consistent iconography
- **Form Handling**: React Hook Form with Zod validation

### Backend Dependencies
- **Web Framework**: Express.js with TypeScript
- **Database**: 
  - Neon Database (serverless PostgreSQL)
  - Drizzle ORM for type-safe database operations
  - Real-time WebSocket integration for live updates
- **Search and Discovery**: 
  - Database-driven search endpoints for businesses and barbers
  - Location-based queries with distance calculations
  - Real-time search result synchronization via WebSocket
- **Development Tools**: tsx for TypeScript execution, esbuild for production builds

### File Upload and Storage
- **Cloud Storage**: Google Cloud Storage integration
- **File Upload**: Uppy.js with AWS S3 and drag-drop support

### Payment Processing
- **Payment Gateway**: Stripe integration with React Stripe.js

### Development and Deployment
- **Development Environment**: Replit-specific plugins and error handling
- **Build Process**: Vite for frontend, esbuild for backend bundling
- **Database Migrations**: Drizzle Kit for schema management