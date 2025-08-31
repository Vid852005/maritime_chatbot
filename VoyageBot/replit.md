# Overview

This is an IME Voyage AI Assistant - a full-stack maritime digital assistant application that helps with voyage planning, cargo matching, cost estimation, vessel tracking, weather monitoring, and document analysis. The application combines React frontend with an Express.js backend, featuring real-time chat capabilities powered by Google's Gemini AI, live vessel tracking through AIS data, maritime weather services, and comprehensive document analysis tools.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: Shadcn/ui component library with Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with CSS custom properties for theming and responsive design
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API endpoints with structured error handling and request/response logging
- **File Upload**: Multer middleware for handling document uploads with memory storage
- **Session Management**: Built-in session handling for user state

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Connection**: Neon Database serverless PostgreSQL connection
- **Schema**: Comprehensive schema including users, chat messages, vessels, voyage plans, and documents
- **Migration**: Drizzle Kit for database schema migrations and management
- **Development Storage**: In-memory storage implementation for development/demo purposes

## Authentication and Authorization
- **User System**: Basic user authentication with username/password
- **Session Management**: Server-side session handling with user context
- **Role-based Access**: User roles system implemented in the database schema

## External Service Integrations

### AI Services
- **Google Gemini AI**: Primary AI engine for processing maritime queries, document analysis, and voyage planning
- **Configuration**: Uses Gemini 2.5 Pro model with structured JSON responses
- **Capabilities**: Natural language processing for maritime domain expertise, document analysis, and intelligent recommendations

### Maritime Data Services
- **AIS Vessel Tracking**: Real-time vessel position updates and tracking capabilities
- **Weather Services**: Maritime weather data integration with OpenWeatherMap API
- **Route Optimization**: Intelligent voyage planning with multiple route options (Suez, Cape, Panama)

### Development Tools
- **Hot Reload**: Vite HMR for fast development iteration
- **Error Handling**: Runtime error overlay for development debugging
- **Code Quality**: TypeScript strict mode with comprehensive type checking
- **Asset Management**: Static asset handling and optimization

## Key Design Patterns
- **Component Composition**: Reusable UI components with proper separation of concerns
- **Server-Client Communication**: RESTful API with structured JSON responses
- **Real-time Updates**: Polling-based updates for live data (vessel positions, weather)
- **Error Boundaries**: Comprehensive error handling at both client and server levels
- **Type Safety**: End-to-end TypeScript with shared schemas between client and server
- **Responsive Design**: Mobile-first approach with adaptive layouts