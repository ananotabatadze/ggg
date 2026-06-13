# JobSeeker - Complete Setup Guide

This guide will help you set up both the frontend and backend of the JobSeeker application.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **PostgreSQL** (v12 or higher) - [Download](https://www.postgresql.org/download/)
- **npm** (comes with Node.js)
- A code editor (VS Code recommended)
- A web browser (Chrome, Firefox, Edge, Safari)

## Step-by-Step Setup

### 1. Database Setup

#### Install PostgreSQL
If you haven't installed PostgreSQL yet, download and install it from the official website.

#### Create Database
Open PostgreSQL command line (psql) or use pgAdmin:

```sql
-- Connect to PostgreSQL
psql -U postgres

-- Create the database
CREATE DATABASE jobseeker_db;

-- Verify creation
\l

-- Exit
\q
```

### 2. Backend Setup

#### Navigate to Project Directory
```bash
cd C:\Users\lshinjikashvili\Desktop\job
```

#### Install Dependencies
```bash
npm install
```

#### Configure Environment Variables
The `.env` file should already exist. Update it if needed:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=jobseeker_db
DB_USER=postgres
DB_PASSWORD=your_postgresql_password_here

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here_change_in_production_12345
JWT_EXPIRES_IN=7d

# CORS Configuration
CLIENT_URL=http://127.0.0.1:5500
```

**Important**: Replace `your_postgresql_password_here` with your actual PostgreSQL password!

#### Initialize Database Schema
```bash
npm run db:setup
```

You should see:
```
✅ Database schema created successfully!
📝 Tables created:
   - users
   - jobs
   - favorites
   - applications
```

#### Seed Sample Data
```bash
npm run db:seed
```

You should see:
```
✅ Database seeded successfully!
📝 Sample data inserted:
   - 10 job listings
```

#### Start the Backend Server
```bash
npm run dev
```

You should see:
```
✅ Database connected successfully
🚀 Server running on port 3000
📝 Environment: development
🌐 API Base URL: http://localhost:3000/api
💚 Health Check: http://localhost:3000/api/health
```

**Test the API**: Open your browser and go to `http://localhost:3000/api/health`

You should see:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### 3. Frontend Setup

The frontend is already complete! You just need to serve it.

#### Option 1: Using VS Code Live Server (Recommended)

1. Open the project folder in VS Code
2. Install the "Live Server" extension by Ritwick Dey
3. Right-click on `index.html`
4. Select "Open with Live Server"
5. The application will open at `http://127.0.0.1:5500`

#### Option 2: Using Python HTTP Server

```bash
# Navigate to the project directory
cd C:\Users\lshinjikashvili\Desktop\job

# Python 3
python -m http.server 5500

# Or Python 2
python -m SimpleHTTPServer 5500
```

Then open: `http://localhost:5500`

#### Option 3: Using Node.js http-server

```bash
# Install globally (one-time)
npm install -g http-server

# Run server
http-server -p 5500

# Open browser to http://localhost:5500
```

### 4. Test the Application

#### Register a New Account
1. Go to `http://127.0.0.1:5500/index.html`
2. Click "Create one"
3. Fill in:
   - Name: Your Name
   - Email: test@example.com
   - Password: password123
4. Click "Create Account"
5. You should be redirected to the jobs page

#### Browse Jobs
- Use the search bar to search for jobs
- Apply filters (Category, Location, Type, Experience)
- Click on any job card to view details
- Click the heart icon to favorite a job

#### Apply to Jobs
1. Click on a job to view details
2. Click "Apply Now"
3. See the success message

#### View Your Applications
- Click "Applications" in the navigation bar
- See all jobs you've applied to

## Project Structure Overview

```
job/
├── frontend/
│   ├── index.html           # Login/Register page
│   ├── jobs.html            # Jobs listing
│   ├── job-detail.html      # Job details
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── auth.js
│       ├── jobs.js
│       └── job-detail.js
├── backend/
│   ├── src/
│   │   ├── domain/          # Entities & interfaces
│   │   ├── application/     # Business logic
│   │   ├── infrastructure/  # Database & repositories
│   │   ├── presentation/    # Controllers & routes
│   │   ├── config/          # Configuration
│   │   └── utils/           # Helper functions
│   └── scripts/             # Database scripts
├── .env                     # Environment variables
├── package.json             # Dependencies
└── README.md
```

## Common Issues & Solutions

### Issue 1: Database Connection Failed
**Error**: `Error: connect ECONNREFUSED 127.0.0.1:5432`

**Solution**:
- Ensure PostgreSQL is running
- Check if the port is correct (default: 5432)
- Verify database credentials in `.env`
- Try: `psql -U postgres -d jobseeker_db` to test connection

### Issue 2: Port Already in Use
**Error**: `Error: listen EADDRINUSE: address already in use :::3000`

**Solution**:
- Change PORT in `.env` to another port (e.g., 3001)
- Or kill the process using the port:
  ```bash
  # Windows
  netstat -ano | findstr :3000
  taskkill /PID <PID> /F
  ```

### Issue 3: CORS Error in Browser
**Error**: `Access to XMLHttpRequest has been blocked by CORS policy`

**Solution**:
- Ensure backend is running
- Check `CLIENT_URL` in `.env` matches your frontend URL
- Default should be: `http://127.0.0.1:5500`

### Issue 4: JWT Token Invalid
**Error**: `Invalid or expired token`

**Solution**:
- Clear browser localStorage
- Re-login to get a new token
- Check `JWT_SECRET` in `.env`

### Issue 5: Frontend Not Updating
**Solution**:
- Clear browser cache (Ctrl + Shift + Delete)
- Hard reload (Ctrl + F5)
- Check browser console for errors

## API Endpoints Quick Reference

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get profile (protected)
- `PUT /api/auth/profile` - Update profile (protected)

### Jobs
- `GET /api/jobs` - Get all jobs (with filters)
- `GET /api/jobs/:id` - Get job by ID
- `GET /api/jobs/search?q=term` - Search jobs
- `GET /api/jobs/:id/similar` - Get similar jobs
- `POST /api/jobs/:id/favorite` - Toggle favorite (protected)
- `GET /api/jobs/favorites/all` - Get favorites (protected)

### Applications
- `POST /api/applications` - Submit application (protected)
- `GET /api/applications` - Get user applications (protected)
- `GET /api/applications/check/:jobId` - Check if applied (protected)
- `DELETE /api/applications/:id` - Withdraw application (protected)

## Development Commands

```bash
# Start backend in development mode (auto-reload)
npm run dev

# Start backend in production mode
npm start

# Reset database (drops and recreates tables)
npm run db:setup

# Add sample data
npm run db:seed
```

## Environment URLs

- **Backend API**: http://localhost:3000/api
- **Frontend**: http://127.0.0.1:5500
- **Health Check**: http://localhost:3000/api/health

## Next Steps

1. ✅ Set up PostgreSQL database
2. ✅ Install Node.js dependencies
3. ✅ Configure environment variables
4. ✅ Initialize database schema
5. ✅ Seed sample data
6. ✅ Start backend server
7. ✅ Open frontend in browser
8. ✅ Register and test the application

## Support

If you encounter any issues:

1. Check the console/terminal for error messages
2. Review this guide again
3. Check the `BACKEND_README.md` for API documentation
4. Ensure all prerequisites are installed
5. Verify all environment variables are set correctly

## Success Checklist

- [ ] PostgreSQL installed and running
- [ ] Database `jobseeker_db` created
- [ ] Node.js dependencies installed (`node_modules` folder exists)
- [ ] `.env` file configured with correct database password
- [ ] `npm run db:setup` completed successfully
- [ ] `npm run db:seed` completed successfully
- [ ] Backend server running (`npm run dev`)
- [ ] Frontend accessible in browser
- [ ] Can register a new account
- [ ] Can login successfully
- [ ] Can view jobs listing
- [ ] Can apply to jobs

---

**Congratulations!** 🎉 Your JobSeeker application is now fully set up and running!
