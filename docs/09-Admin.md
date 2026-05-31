# Admin Panel

## Overview
Admin users have access to administrative features and system management.

## Admin Capabilities

### User Management
- View all users (customers, workers, admins)
- Suspend/activate user accounts
- Verify worker profiles
- View user statistics

### Worker Management
- View worker applications
- Verify worker credentials
- Manage worker categories
- Monitor worker ratings and reviews
- Block workers for misconduct

### Service Management
- View all services on platform
- Remove inappropriate services
- Monitor service categories
- View service statistics

### Booking Management
- View all bookings
- Monitor booking trends
- Resolve booking disputes
- View booking statistics by period

### Payment Management
- View all payments
- Track payment methods
- Monitor transaction failures
- Generate payment reports

### Analytics Dashboard
- Total users count
- Active bookings
- Revenue metrics
- Worker performance ratings
- Customer satisfaction metrics

## Admin Routes

### User Management
```
GET /api/admin/users - Get all users
PUT /api/admin/users/:id - Update user
DELETE /api/admin/users/:id - Delete user
GET /api/admin/users/:id/stats - User statistics
```

### Worker Verification
```
GET /api/admin/workers/pending - Pending applications
POST /api/admin/workers/:id/verify - Verify worker
POST /api/admin/workers/:id/reject - Reject application
```

### Reports
```
GET /api/admin/reports/bookings - Booking statistics
GET /api/admin/reports/payments - Payment statistics
GET /api/admin/reports/workers - Worker performance
GET /api/admin/reports/revenue - Revenue report
```

## Access Control
- Only admin role can access admin routes
- Admin RBAC middleware enforces authorization
- Admin actions are logged for audit purposes
