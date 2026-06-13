# JobSeeker Backend API

A RESTful API built with Express.js and PostgreSQL using Clean Architecture principles.

## Architecture

This project follows **Clean Architecture** with clear separation of concerns:

```
backend/
├── src/
│   ├── domain/                 # Business entities and interfaces
│   │   ├── entities/          # Domain models (User, Job, Application)
│   │   └── interfaces/        # Repository contracts
│   ├── application/           # Business logic layer
│   │   └── use-cases/        # Service classes (AuthService, JobService, etc.)
│   ├── infrastructure/        # External concerns
│   │   ├── database/         # Database schemas and seeds
│   │   └── repositories/     # Repository implementations
│   ├── presentation/          # API layer
│   │   ├── controllers/      # Request handlers
│   │   ├── routes/          # Route definitions
│   │   └── middlewares/     # Express middlewares
│   ├── config/               # Configuration files
│   └── utils/                # Utility functions
└── scripts/                   # Database setup scripts
```

## Features

### Authentication & Authorization
- JWT-based authentication
- Password hashing with bcrypt
- Protected routes with middleware
- Rate limiting on auth endpoints

### Job Management
- Browse and filter jobs
- Search functionality
- Similar jobs recommendations
- Favorite jobs system
- CRUD operations (create, read, update, delete)

### Application System
- Apply to jobs
- Track application status
- View application history
- Withdraw applications

### Security
- Helmet.js for security headers
- CORS configuration
- Input validation with express-validator
- SQL injection protection with parameterized queries
- Rate limiting

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator
- **Security**: helmet, cors, express-rate-limit
- **Logging**: morgan

## Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env` file in the root directory (see `.env.example`):

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=jobseeker_db
DB_USER=postgres
DB_PASSWORD=your_password

# JWT Configuration
JWT_SECRET=your_secret_key_here
JWT_EXPIRES_IN=7d

# CORS Configuration
CLIENT_URL=http://127.0.0.1:5500
```

### 3. Setup PostgreSQL Database

Create the database:

```sql
CREATE DATABASE jobseeker_db;
```

### 4. Run Database Setup

```bash
# Create tables
npm run db:setup

# Seed with sample data
npm run db:seed
```

### 5. Start the Server

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The server will run on `http://localhost:3000`

## API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}

Response: 201 Created
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": { "id": 1, "name": "John Doe", "email": "john@example.com" },
    "token": "jwt_token_here"
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response: 200 OK
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "id": 1, "name": "John Doe", "email": "john@example.com" },
    "token": "jwt_token_here"
  }
}
```

#### Get Profile (Protected)
```http
GET /api/auth/profile
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### Update Profile (Protected)
```http
PUT /api/auth/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Jane Doe"
}

Response: 200 OK
{
  "success": true,
  "message": "Profile updated successfully",
  "data": { ... }
}
```

### Job Endpoints

#### Get All Jobs
```http
GET /api/jobs?category=Technology&location=Remote&type=Full-time&experience=Mid&search=developer&sortBy=recent

Response: 200 OK
{
  "success": true,
  "count": 10,
  "data": [
    {
      "id": 1,
      "title": "Senior Frontend Developer",
      "company": "TechCorp",
      "location": "San Francisco, CA",
      "type": "Full-time",
      "category": "Technology",
      "experience": "Senior",
      "salary": "$120k - $160k",
      "description": "...",
      "isFavorite": false,
      "posted": "2 days ago",
      "applications": 45
    }
  ]
}
```

#### Get Job by ID
```http
GET /api/jobs/:id

Response: 200 OK
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Senior Frontend Developer",
    "fullDescription": "...",
    "requirements": [...],
    "benefits": [...],
    "companyInfo": "...",
    ...
  }
}
```

#### Search Jobs
```http
GET /api/jobs/search?q=developer

Response: 200 OK
{
  "success": true,
  "count": 5,
  "data": [...]
}
```

#### Get Similar Jobs
```http
GET /api/jobs/:id/similar

Response: 200 OK
{
  "success": true,
  "count": 6,
  "data": [...]
}
```

#### Toggle Favorite (Protected)
```http
POST /api/jobs/:id/favorite
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "message": "Added to favorites",
  "data": {
    "isFavorite": true
  }
}
```

#### Get Favorite Jobs (Protected)
```http
GET /api/jobs/favorites/all
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "count": 3,
  "data": [...]
}
```

### Application Endpoints (All Protected)

#### Create Application
```http
POST /api/applications
Authorization: Bearer {token}
Content-Type: application/json

{
  "jobId": 1,
  "coverLetter": "I am interested in this position..."
}

Response: 201 Created
{
  "success": true,
  "message": "Application submitted successfully",
  "data": { ... }
}
```

#### Get User Applications
```http
GET /api/applications
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "count": 5,
  "data": [
    {
      "id": 1,
      "jobId": 1,
      "status": "pending",
      "appliedAt": "2024-01-15",
      "job": {
        "title": "Senior Frontend Developer",
        "company": "TechCorp",
        ...
      }
    }
  ]
}
```

#### Check Application Status
```http
GET /api/applications/check/:jobId
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": {
    "hasApplied": true,
    "message": "Already applied"
  }
}
```

#### Withdraw Application
```http
DELETE /api/applications/:id
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "message": "Application withdrawn successfully"
}
```

### Health Check
```http
GET /api/health

Response: 200 OK
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Database Schema

### Users Table
```sql
id, name, email, password, created_at, updated_at
```

### Jobs Table
```sql
id, title, company, location, type, category, experience, salary,
description, full_description, requirements[], benefits[], company_info,
applications_count, posted_at, created_at, updated_at
```

### Favorites Table
```sql
id, user_id, job_id, created_at
```

### Applications Table
```sql
id, user_id, job_id, status, cover_letter, applied_at, updated_at
```

## Error Handling

All errors follow this format:

```json
{
  "success": false,
  "message": "Error message here"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict (duplicate entry)
- `500` - Internal Server Error

## Rate Limiting

- General API: 100 requests per 15 minutes per IP
- Auth endpoints: 5 requests per 15 minutes per IP

## Development

### Project Structure Principles

1. **Domain Layer**: Pure business logic, no dependencies on external frameworks
2. **Application Layer**: Use cases that orchestrate the domain
3. **Infrastructure Layer**: Implementation details (database, external services)
4. **Presentation Layer**: API interface (controllers, routes, middlewares)

### Adding New Features

1. Create entity in `domain/entities/`
2. Define interface in `domain/interfaces/`
3. Implement repository in `infrastructure/repositories/`
4. Create service in `application/use-cases/`
5. Build controller in `presentation/controllers/`
6. Define routes in `presentation/routes/`

## Testing

```bash
npm test
```

## Security Best Practices

- ✅ JWT authentication
- ✅ Password hashing
- ✅ Input validation
- ✅ SQL injection protection
- ✅ CORS configured
- ✅ Security headers (Helmet)
- ✅ Rate limiting
- ✅ Error handling

## Troubleshooting

### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
Solution: Ensure PostgreSQL is running and credentials in `.env` are correct

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::3000
```
Solution: Change PORT in `.env` or kill process using port 3000

## License

ISC

## Contact

For issues or questions, please create an issue in the repository.
