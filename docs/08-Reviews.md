# Reviews and Ratings

## Review Model
Customers can leave reviews and ratings for workers after a completed booking.

## Review Attributes
- `id` - Unique identifier
- `booking_id` - Reference to completed booking
- `rating` - Rating from 1 to 5
- `comment` - Review text (optional)
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

## Rating Scale
- 1 Star - Poor Service
- 2 Stars - Below Average
- 3 Stars - Average
- 4 Stars - Good
- 5 Stars - Excellent

## Review Operations

### Create Review
```
POST /api/bookings/:booking_id/reviews
Headers: Authorization: Bearer <token>
Body: {
  rating: 1-5,
  comment: string (optional)
}
Response: { id, rating, comment, created_at }
```

### Get Review
```
GET /api/reviews/:id
Response: { id, ...review_data }
```

### Get Worker Reviews
```
GET /api/workers/:worker_id/reviews
Query: sort, page, limit
Response: { data: [], average_rating, total_reviews }
```

### Update Review
```
PUT /api/reviews/:id
Headers: Authorization: Bearer <token>
Body: { rating, comment }
Response: { id, ...updated_data }
```

### Delete Review
```
DELETE /api/reviews/:id
Headers: Authorization: Bearer <token>
Response: { message: "Review deleted" }
```

## Rules

### Review Posting Rules
- Only customers can review
- Review can only be posted after booking completion
- One review per booking
- Review cannot be posted until 24 hours after service completion

### Visibility Rules
- Reviews are publicly visible
- Deleted reviews are removed from public view
- Worker name is visible with review
- Customer name is hidden

## Worker Rating Calculation
- Average of all ratings
- Updated in real-time when new review posted
- Used for worker ranking and recommendations
