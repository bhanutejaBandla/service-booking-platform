# Architecture

## Overview
ServiceNow is a service booking platform that connects customers with service workers.

## System Components

### Frontend
- React-based single-page application
- TailwindCSS for styling
- React Router for navigation
- Context API for state management

### Backend
- Node.js with Express.js
- RESTful API
- JWT-based authentication
- Role-based access control (RBAC)

### Database
- SQL-based relational database
- Entity relationships between users, workers, services, bookings, and payments

## Architecture Diagram

```
┌─────────────┐
│   Frontend  │
│  (React)    │
└──────┬──────┘
       │ HTTP/REST
       │
┌──────▼──────────────────┐
│   Backend (Express)     │
│  ├─ Routes             │
│  ├─ Controllers        │
│  ├─ Services          │
│  └─ Middleware        │
└──────┬──────────────────┘
       │ SQL
       │
┌──────▼──────────┐
│   Database      │
│   (SQL)         │
└─────────────────┘
```

## Design Patterns
- MVC (Model-View-Controller)
- Service Layer Pattern
- Middleware Pattern for cross-cutting concerns
