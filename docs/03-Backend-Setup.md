# Backend Setup Guide

## Prerequisites
- Node.js (v14.0.0 or higher)
- npm or yarn
- Database (MySQL/PostgreSQL)

## Installation Steps

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the backend directory:
```
PORT=5000
NODE_ENV=development
DATABASE_URL=your_database_connection_string
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
```

### 3. Database Setup
```bash
# Run migrations/schema creation
npm run migrate

# Seed initial data (optional)
npm run seed
```

### 4. Start Development Server
```bash
npm run dev
```

The server will be running on `http://localhost:5000`

## Project Structure
- `src/config/` - Configuration files
- `src/controllers/` - Request handlers
- `src/middleware/` - Custom middleware
- `src/models/` - Database models
- `src/routes/` - API routes
- `src/services/` - Business logic
- `src/utils/` - Utility functions
- `database/` - SQL scripts and migrations

## Available Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests
