# Services

## Service Model
A service is offered by a worker and can be booked by customers.

## Service Attributes
- `id` - Unique identifier
- `worker_id` - Reference to worker offering the service
- `name` - Service name
- `description` - Detailed description
- `category` - Service category (e.g., plumbing, cleaning, etc.)
- `price_per_hour` - Hourly rate
- `availability_status` - Available or unavailable
- `created_at` - Creation timestamp

## Service Operations

### Create Service
```
POST /api/services
Headers: Authorization: Bearer <token>
Body: {
  name: string,
  description: string,
  category: string,
  price_per_hour: number
}
Response: { id, ...service_data }
```

### Get All Services
```
GET /api/services
Query Parameters:
  - category: filter by category
  - page: pagination
  - limit: results per page
Response: { data: [], total, page, limit }
```

### Get Service by ID
```
GET /api/services/:id
Response: { id, ...service_data }
```

### Update Service
```
PUT /api/services/:id
Headers: Authorization: Bearer <token>
Body: { updated fields }
Response: { id, ...updated_service_data }
```

### Delete Service
```
DELETE /api/services/:id
Headers: Authorization: Bearer <token>
Response: { message: "Service deleted" }
```

## Service Categories
- Plumbing
- Electrical
- Cleaning
- Carpentry
- Painting
- HVAC
- Landscaping
- Other
