# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Error Response Format
```json
{
  "success": false,
  "message": "Error message",
  "error": {
    "code": "ERROR_CODE",
    "details": "Additional details"
  }
}
```

## Success Response Format
```json
{
  "success": true,
  "message": "Success message",
  "data": {}
}
```

## API Endpoints Summary

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `POST /auth/logout` - Logout user
- `POST /auth/refresh` - Refresh JWT token

### Users
- `GET /users/:id` - Get user profile
- `PUT /users/:id` - Update user profile
- `GET /users/:id/bookings` - Get user bookings

### Workers
- `GET /workers` - Get all workers
- `GET /workers/:id` - Get worker profile
- `PUT /workers/:id` - Update worker profile
- `GET /workers/:id/services` - Get worker services
- `GET /workers/:id/reviews` - Get worker reviews
- `GET /workers/:id/bookings` - Get worker bookings

### Services
- `GET /services` - Get all services
- `POST /services` - Create service
- `GET /services/:id` - Get service
- `PUT /services/:id` - Update service
- `DELETE /services/:id` - Delete service

### Bookings
- `GET /bookings` - Get bookings
- `POST /bookings` - Create booking
- `GET /bookings/:id` - Get booking
- `PUT /bookings/:id` - Update booking
- `DELETE /bookings/:id` - Cancel booking
- `PUT /bookings/:id/status` - Update status

### Payments
- `GET /payments/:id` - Get payment
- `POST /payments` - Create payment
- `POST /payments/:id/process` - Process payment
- `GET /bookings/:booking_id/payments` - Get booking payments

### Reviews
- `GET /reviews/:id` - Get review
- `POST /bookings/:booking_id/reviews` - Create review
- `PUT /reviews/:id` - Update review
- `DELETE /reviews/:id` - Delete review
- `GET /workers/:worker_id/reviews` - Get worker reviews

### Admin
- `GET /admin/users` - Get all users
- `PUT /admin/users/:id` - Update user
- `DELETE /admin/users/:id` - Delete user
- `GET /admin/workers/pending` - Pending worker applications
- `POST /admin/workers/:id/verify` - Verify worker
- `GET /admin/reports/bookings` - Booking statistics
- `GET /admin/reports/payments` - Payment statistics
- `GET /admin/reports/revenue` - Revenue report

## Status Codes
- `200` - OK
- `201` - Created
- `204` - No Content
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Unprocessable Entity
- `500` - Internal Server Error

## Rate Limiting
- 100 requests per 15 minutes per IP
- Admin: 1000 requests per 15 minutes

## Pagination
Default query parameters:
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)

Response includes:
```json
{
  "data": [],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10
  }
}
```
