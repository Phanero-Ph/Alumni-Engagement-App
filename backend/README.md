# Alumni Engagement Platform Backend

## Setup Instructions

### 1. Install PostgreSQL
- Download and install PostgreSQL from https://www.postgresql.org/download/
- During installation, note down the password you set for the `postgres` user

### 2. Create Database
```sql
CREATE DATABASE alumni_db;
```

### 3. Update Configuration
Edit `config.env` file and update the database connection:
```
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/alumni_db
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=3001
NODE_ENV=development
```

### 4. Run Database Schema
```bash
psql -U postgres -d alumni_db -f database.sql
```

### 5. Install Dependencies
```bash
npm install
```

### 6. Start Server
```bash
npm run dev
```

The server will start on http://localhost:3001

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users` - Get all users (admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (admin only)
- `GET /api/users/stats/overview` - Get user statistics (admin only)

### Events
- `GET /api/events` - Get all events
- `GET /api/events/:id` - Get event by ID
- `POST /api/events` - Create event
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event

### Elections
- `GET /api/elections` - Get all elections
- `GET /api/elections/:id` - Get election by ID
- `POST /api/elections` - Create election (admin only)
- `PUT /api/elections/:id` - Update election (admin only)
- `DELETE /api/elections/:id` - Delete election (admin only)
- `POST /api/elections/:id/candidates` - Add candidate
- `POST /api/elections/:id/vote` - Vote in election
- `GET /api/elections/:id/vote-status` - Check vote status

## Health Check
- `GET /api/health` - Server health status 