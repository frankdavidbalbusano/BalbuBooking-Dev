# Barbería Booking Platform

## Overview
This is a comprehensive barbershop booking platform connecting clients, independent barbers, and barbershop owners. It enables appointment booking, service listings, reviews, social content posting, and business analytics. The platform supports three distinct user roles and facilitates management of services, appointments, and business operations, including multi-location support for owners. It has transitioned to full production data and real authentication, with an emphasis on a mobile-first, production-ready architecture.

## Recent Changes (August 2025)
- **Major Syntax Error Resolution**: Fixed systematic import statement errors across 40+ files
- **Component Recreation**: Rebuilt corrupted components (badge.tsx, dynamic-header.tsx, auth-required-modal.tsx)
- **Import Reference Cleanup**: Fixed all broken component references and dependencies
- **Full LSP Diagnostic Resolution**: Eliminated all syntax and type errors (0 remaining errors)
- **Application Status**: Fully functional with Express server running on port 5000
- **Automated Fix Script**: Created systematic solution for similar syntax pattern errors

## User Preferences
Preferred communication style: Simple, everyday language.
UI Requirements: No simulated phone system elements (status bars, home indicators, etc.) - the real phone will show its own system UI.

## System Architecture
### Frontend Architecture
- **Framework**: React with TypeScript (Vite).
- **Routing**: Wouter.
- **UI Components**: Shadcn/UI (Radix UI primitives).
- **Styling**: Tailwind CSS with CSS variables.
- **State Management**: TanStack Query for server state.
- **Design**: Mobile-first, responsive with optimized bottom navigation; search integrated into Home header.

### Backend Architecture
- **Runtime**: Node.js with Express.js.
- **Language**: TypeScript with ES modules.
- **Database**: PostgreSQL with Drizzle ORM.
- **Database Provider**: Neon Database (serverless PostgreSQL).
- **API Design**: RESTful API.

### Data Storage Solutions
- **Primary Database**: PostgreSQL on Neon.
- **ORM**: Drizzle ORM (schema-first).
- **Migrations**: Drizzle Kit.
- **Connection Pooling**: Neon's serverless driver.

### Authentication and Authorization
- **Authentication**: Real user registration/login (email-based).
- **Roles**: Cliente, Barbero, Duenno.
- **Session Management**: Secure session-based.
- **Access Control**: Role-based access and protected routes with automatic redirects.

### Database Schema Design
- **Key Entities**: Users, Businesses, Services, Barbers, Appointments, Posts, Reviews, Follows.

### Core Features Architecture
- **Multi-Role User System**: Distinct functionalities for Clients (booking, reviews), Independent Barbers (own business, services), and Shop Owners (multiple businesses, barber invitation).
- **Real-Time Search and Discovery**: Dynamic search for barbershops/barbers, location-based discovery, real-time updates via WebSocket, and authentic data integration. Supports filtering by "Físicos" and "a Domicilio" services.
- **Appointment Management**: Status-based workflow (pending to completed/cancelled), service-specific booking with duration/pricing, barber availability management, optional notes, user-friendly confirmations, and real-time notifications with SMS integration. Booking system accounts for service duration and displays available/reserved time slots.
- **Social Features**: Post creation (barbers/owners), review/rating system, following system, moderation (hide/report/block), real-time updates for interactions, Instagram-style liking with optimistic updates, and pull-to-refresh feed.
- **Business Management**: Comprehensive suite for business information, multi-location support, service catalog management (CRUD), staff invitation, and dashboard analytics with real-time metrics.

## External Dependencies
### Core Framework Dependencies
- **React Ecosystem**: React, React DOM, TypeScript.
- **Build Tools**: Vite.
- **Routing**: Wouter.
- **HTTP Client**: Native fetch API with TanStack Query.

### UI and Styling Dependencies
- **Component Library**: Radix UI.
- **Styling**: Tailwind CSS.
- **Icons**: Lucide React.
- **Form Handling**: React Hook Form with Zod validation.

### Backend Dependencies
- **Web Framework**: Express.js.
- **Database**: Neon Database (PostgreSQL), Drizzle ORM.
- **Real-time**: WebSocket integration.
- **Development Tools**: tsx, esbuild.

### File Upload and Storage
- **Cloud Storage**: Google Cloud Storage.
- **File Upload**: Uppy.js (with AWS S3 support).

### Payment Processing
- **Payment Gateway**: Stripe (with React Stripe.js).