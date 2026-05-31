# Bookings

## Booking Model
A booking is a contract between a customer and a worker for a specific service on a specific date and time.

## Booking Attributes
- `id` - Unique identifier
- `customer_id` - Reference to customer
- `worker_id` - Reference to worker
- `service_id` - Reference to service
- `booking_date` - Date of booking
- `start_time` - Start time
- `end_time` - End time
- `status` - Booking status
- `created_at` - Creation timestamp

## Booking Status
- `pending` - Awaiting worker confirmation
- `confirmed` - Worker accepted the booking
- `completed` - Service completed
- `cancelled` - Booking cancelled

## Booking Operations

### Create Booking
```
POST /api/bookings
Headers: Authorization: Bearer <token>
Body: {
  service_id: number,
  worker_id: number,
  booking_date: date,
  start_time: time,
  end_time: time
}
Response: { id, ...booking_data }
```

### Get Bookings
```
GET /api/bookings
Headers: Authorization: Bearer <token>
Query: status, customer_id, worker_id
Response: { data: [], total }
```

### Get Booking by ID
```
GET /api/bookings/:id
Headers: Authorization: Bearer <token>
Response: { id, ...booking_data }
```

### Update Booking Status
```
PUT /api/bookings/:id/status
Headers: Authorization: Bearer <token>
Body: { status: "confirmed" | "completed" | "cancelled" }
Response: { id, status, updated_at }
```

### Cancel Booking
```
DELETE /api/bookings/:id
Headers: Authorization: Bearer <token>
Response: { message: "Booking cancelled" }
```

## Booking Workflow
1. Customer creates booking request
2. Booking status set to "pending"
3. Worker reviews and confirms
4. Booking status changes to "confirmed"
5. Service is completed
6. Booking status changes to "completed"
7. Customer can leave review and rating
