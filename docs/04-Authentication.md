# Authentication

## Overview
The application uses JWT (JSON Web Tokens) for stateless authentication with role-based access control (RBAC).

## Authentication Flow

### 1. User Registration
- User submits registration form with email, password, and role
- Password is hashed using bcryptjs
- User record is created in the database
- Success response with user data

### 2. User Login
```
POST /api/auth/login
Body: { email, password }
Response: { token, user, role }
```
- Verify email exists
- Compare password with stored hash
- Generate JWT token on successful validation
- Token includes user ID, email, and role

### 3. Protected Routes
- JWT token sent in `Authorization` header: `Bearer <token>`
- Middleware verifies and decodes token
- Attaches user data to request object
- Proceeds if valid, returns 401 if invalid

## JWT Token Structure
```
Header.Payload.Signature

Payload contains:
- id (user ID)
- email
- role
- iat (issued at)
- exp (expiration time)
```

## Middleware

### Auth Middleware
- Verifies JWT token
- Extracts user information
- Passes to next middleware

### RBAC Middleware
- Checks user role against required roles
- Denies access if role not authorized
- Returns 403 Forbidden if unauthorized

## Roles

### Customer
- Can browse services
- Can book workers
- Can rate workers
- Can manage their bookings

### Worker
- Can create/update services
- Can view bookings
- Can update booking status
- Can manage availability

### Admin
- Full system access
- User management
- Analytics and reports
