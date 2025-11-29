# Kòbnoo VPN

## Overview

Kòbnoo VPN is a full-stack VPN service application built with a React/TypeScript frontend and Express/Node.js backend. The system provides secure VPN connectivity with server management, user authentication, subscription handling, and administrative controls. The application supports both web-based interfaces and mobile client integration through a RESTful API.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18+ with TypeScript, using Vite as the build tool

**UI Component System**: Radix UI primitives with custom shadcn/ui components, styled using Tailwind CSS v4 with CSS variables for theming

**State Management**: 
- TanStack Query (React Query) for server state management and data fetching
- React hooks for local component state
- Form handling via React Hook Form with Zod schema validation

**Routing**: Wouter for lightweight client-side routing

**Design Pattern**: Component-based architecture with separation of pages, layouts, and reusable UI components. The application uses a mobile-first responsive design with specific mobile layouts for app views.

### Backend Architecture

**Framework**: Express.js running on Node.js with TypeScript

**API Design**: RESTful API following versioned endpoint pattern (`/api/v1/...`)

**Request/Response Pattern**: Standardized JSON response format with status, data, error, and timestamp fields for consistency

**Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple) for persistent session storage

**Authentication**: 
- bcryptjs for password hashing
- Email/password authentication
- Support for social authentication endpoints
- Guest mode access capability

**Security**: 
- Password hashing with bcrypt (10 rounds)
- Session-based authentication with secure cookies
- Input validation using Zod schemas

### Data Storage

**Database**: PostgreSQL accessed via Neon serverless driver

**ORM**: Drizzle ORM for type-safe database queries and schema management

**Schema Design**: 
- Users table with tier-based access (free/premium) and FCM token storage
- Servers table with location, capacity, and categorization data
- Sessions table tracking VPN connection sessions with bandwidth metrics
- Subscriptions table for premium tier management
- Admin settings and notifications tables for system configuration
- App branding table for white-label customization

**Migration Strategy**: Drizzle Kit for database schema migrations stored in `/migrations` directory

### API Structure

**Authentication Endpoints**:
- POST `/api/v1/auth/register` - User registration with email/password
- POST `/api/v1/auth/login` - User login with email/password
- POST `/api/v1/auth/google` - Google social login (receives verified Google ID from mobile client)
- POST `/api/v1/auth/apple` - Apple social login (receives verified Apple ID from mobile client)

**Server Management**:
- GET `/api/v1/servers` - List all VPN servers
- GET `/api/v1/servers/recommended` - Get recommended server based on user tier

**User Profile**:
- PUT `/api/v1/user/profile` - Update user profile (name, email, avatarUrl)
- PUT `/api/v1/user/password` - Change user password (for email auth users only)
- DELETE `/api/v1/user/account` - Delete user account (requires password for email users)

**Subscription Management**:
- GET `/api/v1/subscription/plans` - List subscription plans
- POST `/api/v1/subscription/validate` - Validate in-app purchases
- POST `/api/v1/user/subscription/cancel` - Cancel active subscription

**Branding & Customization**:
- GET `/api/v1/settings/branding` - Get app branding settings (public)
- PUT `/api/v1/admin/branding` - Update app branding settings (admin only)

The branding system allows admins to customize:
- App name and logo URL
- Hero section content (title, subtitle, badge, CTAs)
- Features list with icons
- Statistics display
- Pricing plans
- Customer testimonials
- Footer text

**Response Format**: All API responses follow a standardized structure with status, data/error objects, and timestamps for consistency and client-side error handling.

### External Dependencies

**Firebase Integration**:
- Firebase Cloud Messaging (FCM) for push notifications
- FCM tokens stored per user for targeted notifications
- Server-side notification delivery system

**Payment Processing**:
- Stripe integration planned for subscription payments
- In-app purchase validation for mobile platforms (iOS/Android)
- Configurable via admin settings

**Advertising Platform**:
- Google AdMob integration for free tier users
- Configurable ad unit IDs for banner, interstitial, and rewarded ads
- Platform-specific app IDs for Android and iOS

**Email Services**:
- Planned integration for transactional emails
- User verification and notification capabilities

**Development Tools**:
- Replit-specific plugins for development environment
- Vite plugins for runtime error handling and cartographer
- Meta images plugin for dynamic Open Graph image generation

**CDN & Assets**:
- Google Fonts integration (Inter, Outfit, Space Mono)
- WebSocket support via ws package for real-time database connections

**Client Libraries**:
- Recharts for data visualization in admin dashboard
- Vaul for drawer components
- Embla Carousel for carousel functionality
- CMDK for command palette interface