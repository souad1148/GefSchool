# University Schedule Management System (GEF)

## Overview

GEF (Gestion des Emplois du Temps) is a comprehensive university schedule management system designed to handle academic timetabling with automatic conflict detection. The application provides an intuitive interface for managing teachers, students, subjects, rooms, and schedules while automatically detecting and resolving scheduling conflicts in real-time.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Framework**: Radix UI components with shadcn/ui design system
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **Authentication**: JWT-based authentication with role-based access control

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Real-time Communication**: WebSocket integration for live notifications
- **Session Management**: PostgreSQL-based session storage
- **Authentication**: JWT tokens with bcrypt for password hashing

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Neon serverless hosting
- **Schema Management**: Drizzle Kit for migrations and schema evolution
- **Connection Pooling**: Neon serverless connection pooling for scalability

### Authentication and Authorization
- **Authentication Method**: JWT (JSON Web Tokens) stored in localStorage
- **Role-Based Access Control**: Six distinct user roles (admin, dean, department_head, program_head, teacher, student)
- **Protected Routes**: Component-level route protection with role verification
- **Password Security**: bcrypt hashing for secure password storage

### Core Domain Models
- **Users**: Role-based user management with hierarchical permissions
- **Academic Structure**: Departments → Programs → Groups → Students
- **Resources**: Teachers, Subjects, Rooms with availability tracking
- **Schedules**: Time-based course assignments with conflict detection
- **Conflicts**: Automated detection of scheduling conflicts with resolution tracking

### Real-time Features
- **WebSocket Manager**: Custom WebSocket client for real-time notifications
- **Conflict Detection**: Automatic detection of room double-bookings, teacher overloads, and schedule overlaps
- **Live Updates**: Real-time schedule updates and conflict notifications

### UI/UX Architecture
- **Design System**: Consistent component library based on Radix UI primitives
- **Responsive Design**: Mobile-first approach with Tailwind CSS utilities
- **Accessibility**: ARIA-compliant components with keyboard navigation support
- **Theming**: CSS custom properties for light/dark theme support

## External Dependencies

### Core Infrastructure
- **Database Hosting**: Neon Database (PostgreSQL serverless)
- **WebSocket Library**: ws for Node.js WebSocket server implementation
- **Session Store**: connect-pg-simple for PostgreSQL session management

### Frontend Libraries
- **UI Components**: Radix UI component primitives (@radix-ui/react-*)
- **State Management**: TanStack React Query for server state synchronization
- **Form Handling**: React Hook Form with Zod validation
- **Styling**: Tailwind CSS with class-variance-authority for component variants
- **Icons**: Lucide React icon library
- **Date Handling**: date-fns for date manipulation and formatting

### Backend Libraries
- **Database**: Drizzle ORM with Neon serverless adapter
- **Validation**: Zod for schema validation and TypeScript integration
- **Authentication**: jsonwebtoken for JWT token handling, bcryptjs for password hashing
- **Development**: tsx for TypeScript execution, esbuild for production builds

### Development Tools
- **Build System**: Vite with React plugin and TypeScript support
- **Code Quality**: TypeScript compiler with strict mode enabled
- **Database Migrations**: Drizzle Kit for schema management
- **Development Environment**: Replit-specific plugins for cartographer and error overlay