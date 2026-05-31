# Payments

## Payment Model
Payments are processed after a booking is completed.

## Payment Attributes
- `id` - Unique identifier
- `booking_id` - Reference to booking
- `amount` - Payment amount
- `payment_method` - Method used (card, bank transfer, etc.)
- `transaction_id` - External transaction ID
- `status` - Payment status
- `created_at` - Creation timestamp

## Payment Status
- `pending` - Payment awaiting processing
- `completed` - Payment successfully processed
- `failed` - Payment failed

## Payment Operations

### Create Payment
```
POST /api/payments
Headers: Authorization: Bearer <token>
Body: {
  booking_id: number,
  payment_method: string,
  amount: number
}
Response: { id, transaction_id, status }
```

### Get Payment
```
GET /api/payments/:id
Headers: Authorization: Bearer <token>
Response: { id, ...payment_data }
```

### Process Payment
```
POST /api/payments/:id/process
Headers: Authorization: Bearer <token>
Body: { payment_details }
Response: { status, transaction_id }
```

### Get Payment History
```
GET /api/bookings/:booking_id/payments
Headers: Authorization: Bearer <token>
Response: { data: [] }
```

## Payment Processing

### Steps
1. Customer initiates payment after booking completion
2. Payment details are validated
3. Payment gateway processes transaction
4. Transaction ID is recorded
5. Payment status updated to "completed" or "failed"
6. Confirmation sent to customer and worker

### Supported Payment Methods
- Credit/Debit Card
- Bank Transfer
- Digital Wallet
- PayPal

## Refund Policy
- Full refund if booking cancelled before 24 hours
- 50% refund if cancelled within 24 hours
- No refund if service already started
