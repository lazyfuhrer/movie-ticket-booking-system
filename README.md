# 🎬 Movie Ticket Booking System

A full-stack movie ticket booking system built with Node.js, Express, React, PostgreSQL, and Redis. This system implements concurrent seat booking with race condition protection using Redis atomic operations and Prisma transactions.

## 🚀 Features

- **User Authentication**: JWT-based authentication with registration and login
- **Movie Management**: Browse movies with shows and seat availability
- **Concurrent Seat Booking**: Race condition-safe seat blocking and booking
- **Real-time Seat Status**: Visual seat grid showing available, blocked, and booked seats
- **Redis Caching**: Efficient caching for movie listings
- **Automatic Seat Timeout**: Seats automatically become available after 5 minutes if not confirmed

## 🏗️ Tech Stack

### Backend
- **Node.js** with **Express.js**
- **TypeScript** for type safety
- **Prisma** ORM with PostgreSQL
- **Redis** for caching and concurrent seat locking
- **JWT** for authentication
- **bcrypt** for password hashing

### Frontend
- **React** with **TypeScript**
- **Vite** for build tooling
- **React Router** for routing
- **Axios** for API calls
- **Tailwind CSS** for styling

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **PostgreSQL** (v12 or higher)
- **Redis** (v6 or higher)
- **npm** or **yarn**

## 🔧 Setup Instructions

### Docker Setup (Default & Recommended)

The easiest way to run the entire application is using Docker Compose. This setup includes PostgreSQL, Redis, Backend, and Frontend services, all containerized and ready to use.

#### Prerequisites

- **Docker Desktop** or **Docker Engine** installed on your system
- **Docker Compose** (usually included with Docker Desktop)

#### Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd movie-ticket-booking-system

# Copy environment file (optional - defaults are provided)
cp .env.example .env

# Start all services (Postgres, Redis, Backend, Frontend)
# On first start, the backend automatically runs migrations and seeds the database.
docker compose up -d

# OPTIONAL: Reseed database later (after containers are healthy)
# Only needed if you want to reset sample data.
docker compose exec backend npm run seed
```

The application will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **PostgreSQL**: localhost:5434 (default, configurable via `POSTGRES_PORT`)
- **Redis**: localhost:6380 (default, configurable via `REDIS_PORT`)

#### Environment Configuration (.env)

Create a `.env` file in the root directory (optional - defaults are provided):

```env
# PostgreSQL Configuration
POSTGRES_USER=ticket_user
POSTGRES_PASSWORD=ticket_password
POSTGRES_DB=movie_booking
POSTGRES_PORT=5434

# Redis Configuration
REDIS_PORT=6380

# Backend Configuration
BACKEND_PORT=5000
JWT_SECRET=your-secret-key-change-in-production

# Frontend Configuration
FRONTEND_PORT=5173
```

**Note**: If ports 5432, 5433, 6379, or 6380 are already in use, update the port values in `.env` or stop the conflicting services.

#### Production Mode (Docker)

```bash
# Build and start all services
docker compose up -d --build

# View logs
docker compose logs -f

# Stop services
docker compose down

# Stop and remove volumes (deletes data)
docker compose down -v
```

#### Development Mode (Docker)

For development with hot-reloading:

```bash
# Start development services
docker compose -f docker-compose.dev.yml up

# View logs
docker compose -f docker-compose.dev.yml logs -f
```

#### Services Overview

- **PostgreSQL**: Database service (port 5434 by default)
- **Redis**: Cache and seat locking service (port 6380 by default)
- **Backend**: Node.js/Express API (port 5000)
  - Automatically runs Prisma migrations on startup
  - Automatically seeds database with sample data
- **Frontend**: React application served by Nginx (port 5173)

#### Viewing Data

**Prisma Studio** (Visual Database Browser):
```bash
docker compose exec backend npx prisma studio
```
Then open http://localhost:5555 in your browser.

**PostgreSQL CLI**:
```bash
docker compose exec postgres psql -U ticket_user -d movie_booking
```

**Redis CLI**:
```bash
docker compose exec redis redis-cli
```

**API Endpoints**:
```bash
# View movies
curl http://localhost:5000/movies | jq
```

#### Running Commands

```bash
# Backend commands
# (Seeding runs automatically on first docker compose up; this is only for manual reseeding)
docker compose exec backend npm run seed
docker compose exec backend npm run cleanup
docker compose exec backend npx prisma studio

# View logs
docker compose logs -f backend
docker compose logs -f frontend
```

#### Troubleshooting

**Port Already in Use**:
- Update `.env` file with different ports, or stop the conflicting services

**Database Connection Issues**:
```bash
# Check container status
docker compose ps

# Check PostgreSQL logs
docker compose logs postgres

# Verify environment variables
docker compose exec backend env | grep DATABASE_URL
```

**Redis Connection Issues**:
```bash
# Test Redis connection
docker compose exec redis redis-cli ping
```

**Rebuild Services**:
```bash
# Rebuild without cache
docker compose build --no-cache

# Rebuild and restart
docker compose up -d --build
```

**Reset Everything**:
```bash
# Stop and remove containers, networks, and volumes
docker compose down -v

# Start fresh
docker compose up -d
```

### Manual Setup (Advanced)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd movie-ticket-booking-system
```

### 2. Backend Setup

```bash
cd movie-booking-backend
npm install
```

#### 2.1 Environment Configuration

Create a `.env` file in the `movie-booking-backend` directory:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/movie_booking?schema=public"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="jwt-secret-key"
PORT=5000
```

#### 2.2 Database Setup

1. Create a PostgreSQL database:
```sql
CREATE DATABASE movie_booking;
```

2. Run Prisma migrations:
```bash
npx prisma migrate dev
```

3. Seed the database with sample data:
```bash
npm run seed
```

This will create:
- 4 movies (The Matrix, Inception, Interstellar, The Dark Knight)
- 3 shows per movie
- 25 seats per show (5x5 grid), all initially available

#### 2.3 Start Backend Server

```bash
npm run dev
```

The backend server will start on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd movie-booking-frontend
npm install
```

#### 3.1 Environment Configuration

Update the API base URL in `src/api/api.ts` if needed (default: `http://localhost:5000`)

#### 3.2 Start Frontend Development Server

```bash
npm run dev
```

The frontend will start on `http://localhost:5173`

## 🎯 Usage

### Accessing the Application

1. Open your browser and navigate to `http://localhost:5173`
2. Register a new account or login with existing credentials
3. Browse available movies
4. Select a show time
5. Choose and block seats (you have 5 minutes to confirm)
6. Confirm your booking

### Available Scripts

#### Backend Scripts

```bash
npm run dev          # Start development server with hot reload
npm run start        # Start production server
npm run seed         # Seed database with sample data
npm run cleanup      # Delete all data from database and cache
```

#### Frontend Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
```

## 🪑 Temporary Seat Blocking Logic

This is how temporary (5‑minute) seat booking works end-to-end:

1. **User selects seats on the Seats page**
   - Frontend keeps a local list of `selectedSeats` (labels like `A1`, `B3`, etc.).
   - When the user clicks **Block Seats**, the frontend calls:
     - `POST /booking/block` with `{ showId, seats: ["A1", "A2", ...] }`.

2. **Backend creates a temporary lock in Redis**
   - For each seat label, the backend builds a Redis key:
     - `seat_block:<showId>:<seatLabel>` (for example `seat_block:show123:A1`).
   - It runs an atomic command for each seat:
     - `SET key userId NX EX 300`
       - `NX`: only succeeds if the key does **not** already exist (prevents two users blocking the same seat).
       - `EX 300`: key automatically expires after **300 seconds / 5 minutes**.
   - If **any** seat is already blocked, it:
     - Deletes all keys it just set for this request (rollback).
     - Returns a `409` error to the client saying the seat is already blocked/booked.
   - If **all** seats are blocked successfully:
     - It returns success and the TTL (`300` seconds) to the client.

3. **Frontend timer and visual state**
   - After a successful block:
     - `blockedSeats` is set to the seat labels that were blocked.
     - `selectedSeats` is cleared so blocked seats show in **yellow** instead of blue.
     - `timeLeft` is set to `300` and a 1‑second countdown starts.
   - While `timeLeft > 0` and `blockedSeats.length > 0`, the UI:
     - Shows a banner like **“Time remaining: 4:59”** and the list of blocked seats.
     - Renders these seats as **yellow** (`BLOCKED`) with a label like “Blocked by you”.
   - If the timer reaches `0`:
     - `blockedSeats` and `selectedSeats` are cleared on the client.
     - The Redis keys also expire automatically, so those seats become available again globally.

4. **Confirming the booking**
   - When the user clicks **Confirm Booking**, the frontend calls:
     - `POST /booking/confirm` with `{ showId, seats: blockedSeats }`.
   - Backend logic:
     1. **Verify ownership in Redis**
        - For each requested seat, it reads `seat_block:<showId>:<seatLabel>` from Redis.
        - It rejects the request if:
          - The key is missing (block expired) → `409` with a “block expired” style message.
          - The key belongs to a different user → `403` “You do not own the seat block”.
     2. **Run a Prisma transaction**
        - In a single `$transaction`:
          - Reads all seats from the DB with status `AVAILABLE` for the given labels.
          - If the count doesn’t match the requested seats, it throws (some were already booked).
          - Updates those seats to `BOOKED`.
          - Creates a `booking` record with `status: "CONFIRMED"`.
     3. **Cleanup**
        - Deletes all `seat_block:<showId>:<seatLabel>` keys from Redis.
        - Clears the `movies:all` cache so the new seat statuses show up.
   - On success, the frontend:
     - Marks those seats as **red** (`BOOKED`) in local state.
     - Clears `blockedSeats` and `selectedSeats` and resets the timer.
     - Shows a success message and refetches seats to stay in sync with the server.

5. **What other users see**
   - Any other user viewing the same show:
     - Always gets seat data from the DB, with `BOOKED` seats marked permanently.
     - Additionally, the frontend fetches `GET /booking/blocked?showId=...`:
       - Returns `blockedSeats` (all labels blocked in Redis).
       - Returns `userBlockedSeats` and TTLs only for the **current** user, if logged in.
     - The UI:
       - Marks any seat in `blockedSeats` as **yellow** (`BLOCKED`) unless it is already `BOOKED`.
       - Still prevents clicking on yellow seats that are blocked by another user.

## 🔒 Race Condition Prevention

This system implements robust race condition protection for concurrent seat booking:

### Redis Atomic Operations

Seat blocking uses Redis `SET NX EX` (SET if Not eXists with Expiration) for atomic operations:

```typescript
await redis.set(key, userId, {
  NX: true,  // Only set if key doesn't exist (atomic check-and-set)
  EX: 300    // Expire after 300 seconds (5 minutes)
});
```

**How it works:**
1. When a user requests to block a seat, the system attempts to set a Redis key atomically
2. If the key already exists (seat is blocked by another user), the operation fails
3. Only one user can successfully block a seat at a time
4. The key automatically expires after 5 minutes (TTL), making the seat available again

### Prisma Transactions

Booking confirmation uses Prisma transactions to ensure atomicity:

```typescript
await prisma.$transaction(async (tx) => {
  // Check seat availability
  // Update seat status to BOOKED
  // Create booking record
  // All operations succeed or fail together
});
```

**Benefits:**
- Prevents double-booking even under high concurrency
- Ensures data consistency
- All-or-nothing operation guarantee

## ⏱️ Redis TTL (Time To Live) Explanation

### Seat Blocking TTL

- **Duration**: 5 minutes (300 seconds)
- **Purpose**: Temporary reservation while user completes booking
- **Automatic Expiration**: Redis automatically removes the key after TTL expires
- **No Cron Jobs Needed**: TTL handles cleanup automatically

### Cache TTL

- **Movies Cache**: 1 hour (3600 seconds)
- **Invalidation**: Cache is cleared when bookings are confirmed to reflect updated seat statuses

## 📁 Project Structure

```
movie-ticket-booking-system/
├── movie-booking-backend/
│   ├── src/
│   │   ├── app.ts                 # Express app configuration
│   │   ├── server.ts              # Server entry point
│   │   ├── config/                # Configuration files
│   │   │   ├── prisma.ts          # Prisma client
│   │   │   ├── redis.ts           # Redis client
│   │   │   └── jwt.ts             # JWT utilities
│   │   ├── controllers/           # Request handlers
│   │   │   ├── auth.controller.ts
│   │   │   ├── movie.controller.ts
│   │   │   └── booking.controller.ts
│   │   ├── routes/                # API routes
│   │   │   ├── auth.routes.ts
│   │   │   ├── movie.routes.ts
│   │   │   └── booking.routes.ts
│   │   ├── middlewares/           # Express middlewares
│   │   │   ├── auth.middleware.ts
│   │   │   ├── optionalAuth.middleware.ts
│   │   │   └── error.middleware.ts
│   │   ├── services/              # Business logic
│   │   │   └── movie.service.ts
│   │   ├── utils/                 # Utility functions
│   │   │   └── redisKeys.ts
│   │   └── prisma/
│   │       └── schema.prisma      # Database schema
│   └── prisma/
│       ├── seed.ts                # Database seeding script
│       └── cleanup-all.ts         # Cleanup script (deletes all data)
│
└── movie-booking-frontend/
    ├── src/
    │   ├── App.tsx                # Main app component
    │   ├── main.tsx               # Entry point
    │   ├── api/
    │   │   └── api.ts             # Axios configuration
    │   ├── pages/                 # Page components
    │   │   ├── Login.tsx
    │   │   ├── Register.tsx
    │   │   ├── Movies.tsx
    │   │   ├── Shows.tsx
    │   │   └── Seats.tsx
    │   ├── components/            # Reusable components
    │   │   ├── Navbar.tsx
    │   │   ├── MovieCard.tsx
    │   │   ├── Seat.tsx
    │   │   ├── SeatGrid.tsx
    │   │   ├── ProtectedRoute.tsx
    │   │   ├── PublicRoute.tsx
    │   │   └── HomeRedirect.tsx
    │   └── context/
    │       └── AuthContext.tsx    # Authentication context
    └── package.json
```

## 🔌 API Endpoints

### Authentication
- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login and get JWT token

### Movies
- `GET /movies` - Get all movies with shows and seats (cached)

### Booking
- `GET /booking/blocked?showId=<id>` - Get blocked seats for a show (optional auth)
- `POST /booking/block` - Block seats (requires auth)
- `POST /booking/confirm` - Confirm booking (requires auth)

## 🎨 Seat Status Colors

- 🟢 **Green**: Available seats
- 🟡 **Yellow**: Blocked seats (temporarily reserved)
- 🔴 **Red**: Booked seats (permanently reserved)
- 🔵 **Blue**: Selected seats (user's current selection)

## ⚠️ Assumptions

1. **Single Redis Instance**: The system assumes a single Redis instance. For distributed systems, consider Redis Cluster or Redlock algorithm.

2. **Network Reliability**: Assumes stable network connections. Network failures during booking confirmation may require retry logic.

3. **Clock Synchronization**: Redis TTL relies on server clock. Ensure all servers have synchronized clocks.

4. **Database Constraints**: Foreign key constraints ensure referential integrity. Seats cannot be deleted if bookings exist.

5. **User Session**: JWT tokens are stored in localStorage. For production, consider httpOnly cookies for better security.

6. **Seat Grid**: All shows use a 5x5 seat grid (A1-E5). This can be customized per show if needed.

7. **Booking Timeout**: 5-minute timeout for seat blocking. This can be adjusted based on requirements.
