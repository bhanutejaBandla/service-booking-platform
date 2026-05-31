# Worker Features

## Worker Model
Workers are service providers who offer their services to customers.

## Worker Attributes
- `id` - Unique identifier
- `user_id` - Reference to user account
- `category` - Service category/specialization
- `experience_years` - Years of experience
- `rating` - Average rating (calculated from reviews)
- `verification_status` - Verification status
- `created_at` - Registration timestamp

## Verification Status
- `pending` - Awaiting admin verification
- `verified` - Worker account verified
- `rejected` - Application rejected
- `suspended` - Account suspended

## Worker Dashboard

### Services Management
- View/create/edit/delete services
- Set service availability
- Update service pricing
- View service bookings

### Bookings Management
- View pending bookings
- Accept/reject bookings
- Update booking status
- Mark service as completed

### Profile Management
- Update profile information
- Upload verification documents
- Add portfolio/experience
- Update availability schedule

### Revenue Tracking
- View earnings
- Track completed bookings
- Monitor payments received
- Download earnings reports

## Worker Operations

### Worker Profile
```
GET /api/workers/:id
Response: { id, user_id, category, rating, verification_status }
```

### Update Worker Profile
```
PUT /api/workers/:id
Headers: Authorization: Bearer <token>
Body: { category, experience_years, bio }
Response: { ...updated_profile }
```

### Get Worker Services
```
GET /api/workers/:id/services
Response: { data: [] }
```

### Get Worker Bookings
```
GET /api/workers/:id/bookings
Headers: Authorization: Bearer <token>
Query: status
Response: { data: [] }
```

### Update Service Availability
```
PUT /api/workers/:id/availability
Headers: Authorization: Bearer <token>
Body: { day, start_time, end_time, is_available }
Response: { ...availability }
```

## Worker Rating System
- Ratings calculated from customer reviews
- Updated in real-time
- Range from 1 to 5 stars
- Displayed on worker profile
- Used for worker recommendations
