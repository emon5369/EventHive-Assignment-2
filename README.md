# EventHive API

EventHive is a RESTful event management and ticket booking API built with Node.js, Express, TypeScript and PostgreSQL.

Organizers can create and manage events, while attendees and organizers both can search events and book or cancel tickets.

## Project Links

- **Live Deployment:** https://event-hive-assignment-2-sigma.vercel.app
- **GitHub Repository:** https://github.com/emon5369/EventHive-Assignment-2
- **Interview Video:** https://drive.google.com/drive/folders/1b6WtL7qyuyE4ejpVdiTWLCxfRlOfkS-7?usp=sharing

## Technology Stack

- Node.js
- Express 5
- TypeScript
- PostgreSQL
- JWT Authentication
- bcryptjs
- pg
- dotenv
- CORS

## Features

- User registration and login
- Password hashing with bcrypt
- JWT-based authentication
- Organizer and attendee roles
- Event creation, updating, and deletion
- Event search
- Ticket booking and cancellation
- Automatic seat availability updates
- Automatic database table initialization

## Getting Started

### Prerequisites

- Node.js 22 or 24
- npm
- PostgreSQL

### Installation

```bash
git clone https://github.com/emon5369/EventHive-Assignment-2.git

cd EventHive-Assignment-2

npm install
```

### Environment Variables

Create a `.env` file in the root directory.

See [`.env.example`](/.env.example) for the environment template.

Environment variables:

- `PORT`: Server port. Defaults to 3000.
- `DATABASE_URL`: PostgreSQL connection string.
- `JWT_SECRET`: Secret key used for JWT authentication.
- `JWT_EXPIRES_IN`: JWT token expiration time.

### Run Locally

Start the development server:

```bash
npm run dev
```

Build the project:

```bash
npm run build
```

Run the production build:

```bash
node dist/server.js
```

The API will be available at:

```text
http://localhost:3000
```

The database tables are initialized automatically when the server starts.

## API Documentation

### Base URL

```text
http://localhost:3000/api/v1
```

For deployment, replace the base URL with your live deployment URL.

### Authentication

Protected endpoints require a JWT token in the request header.

```http
Authorization: Bearer YOUR_TOKEN
```

Supported roles:

- `attendee`
- `organizer`

---

## Authentication

### 1. Register a User

**POST** `/auth/signup`

Access: Public

**Request:**

```json
{
  "name": "Emon Hossain",
  "email": "emon@gmail.com",
  "password": "123",
  "role": "attendee"
}
```

**Response:**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Emon Hossain",
    "email": "emon@gmail.com",
    "role": "attendee",
    "created_at": "2026-12-13T17:42:23.811Z",
    "updated_at": "2026-12-13T17:42:23.811Z"
  }
}
```

### 2. Login

**POST** `/auth/login`

Access: Public

**Request:**

```json
{
  "email": "emon@gmail.com",
  "password": "123"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Emon Hossain",
      "email": "emon@gmail.com",
      "role": "attendee"
    }
  }
}
```

---

## Events

### 3. Create an Event

**POST** `/events`

Access: Organizer

**Request:**

```json
{
  "title": "Tech Conference 2026",
  "description": "A conference for developers and technology leaders",
  "category": "Technology",
  "date": "2026-12-20T09:00:00.000Z",
  "location": "Dhaka",
  "total_seats": 100,
  "price": 500
}
```

**Response:**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 10,
    "title": "Tech Conference 2026",
    "description": "A conference for developers and technology leaders",
    "category": "Technology",
    "date": "2026-12-20T09:00:00.000Z",
    "location": "Dhaka",
    "total_seats": 100,
    "available_seats": 100,
    "price": "500.00",
    "organizer_id": 1,
    "created_at": "2026-12-13T17:42:23.811Z",
    "updated_at": "2026-12-13T17:42:23.811Z"
  }
}
```

### 4. Get All Events

**GET** `/events`

Access: Public

**Request:**

```http
GET /api/v1/events
```

Search events using the `search` query parameter:

```http
GET /api/v1/events?search=typescript
```

**Response:**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 2,
      "created_at": "2026-12-08T05:25:51.209Z",
      "updated_at": "2026-12-08T05:25:51.209Z"
    }
  ]
}
```

### 5. Get Event by ID

**GET** `/events/:id`

Access: Public

**Request:**

```http
GET /api/v1/events/10
```

**Response:**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 10,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-12-12T02:39:40.374Z",
    "updated_at": "2026-12-12T04:59:46.538Z",
    "organizer": {
      "id": 3,
      "name": "Rahul",
      "email": "rahul@gmail.com"
    }
  }
}
```

### 6. Update an Event

**PATCH** `/events/:id`

Access: Event owner (Organizer)

**Request:**

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

**Response:**

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

### 7. Delete an Event

**DELETE** `/events/:id`

Access: Event owner (Organizer)

**Request:**

```http
DELETE /api/v1/events/10
```

**Response:**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

---

## Bookings

### 8. Book Tickets

**POST** `/bookings`

Access: Authenticated users

An organizer cannot book tickets for their own event.

**Request:**

```json
{
  "event_id": 10,
  "tickets_booked": 2
}
```

**Response:**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 20,
    "event_id": 10,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "1000.00",
    "status": "confirmed",
    "created_at": "2026-12-13T17:58:28.552Z",
    "updated_at": "2026-12-13T17:58:28.552Z"
  }
}
```

### 9. Get My Bookings

**GET** `/bookings`

Access: Authenticated users

**Request:**

```http
GET /api/v1/bookings
```

**Response:**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 4,
      "event": {
        "id": 5,
        "title": "test event",
        "date": "2027-12-09T18:00:00",
        "location": "Chandpur"
      },
      "tickets_booked": 3,
      "total_price": "1500.00",
      "status": "cancelled",
      "created_at": "2026-12-13T17:58:28.552Z"
    }
  ]
}
```

### 10. Cancel a Booking

**PATCH** `/bookings/:id/cancel`

Access: Booking owner

**Request:**

```http
PATCH /api/v1/bookings/20/cancel
```

**Response:**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 20,
    "event_id": 10,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "1000.00",
    "status": "cancelled",
    "created_at": "2026-12-13T17:58:28.552Z",
    "updated_at": "2026-12-13T18:00:38.406Z"
  }
}
```

---

## Database Structure

EventHive uses PostgreSQL with three primary tables:

### Users

Stores account and authentication information.

- `id`
- `name`
- `email`
- `password`
- `role`
- `created_at`
- `updated_at`

### Events

Stores event information and ticket availability.

- `id`
- `title`
- `description`
- `category`
- `date`
- `location`
- `total_seats`
- `available_seats`
- `price`
- `organizer_id`
- `created_at`
- `updated_at`

### Bookings

Stores ticket booking information.

- `id`
- `event_id`
- `attendee_id`
- `tickets_booked`
- `total_price`
- `status`
- `created_at`
- `updated_at`
