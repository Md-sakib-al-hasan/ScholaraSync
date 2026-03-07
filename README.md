# ScholaraSync – High-Performance Academic Management System

ScholaraSync is a robust and scalable backend API designed for managing academic data at scale. It features secure JWT-based authentication, comprehensive CRUD operations for institutes, students, courses, and results, and advanced analytics powered by optimized database queries.

**Live Server**: [https://scholarasync.sakibalhasa.xyz/](https://scholarasync.sakibalhasa.xyz/)

## 🚀 Key Features

- **Advanced Authentication**: JWT-based login, registration, and password management with role-based access control (RBAC).
- **Scalable Database Design**: Optimized PostgreSQL schema with indexes on high-traffic fields.
- **Large-Scale Data Support**: Seeding scripts for 0.4 million records (0.1M per table) to demonstrate real-world performance.
- **Optimized Analytics**: Complex aggregations for "Top Courses per Year" and "Top Ranking Students" implemented at the database level.
- **Pagination & Filtering**: Efficient data retrieval using server-side pagination and type-safe filtering.

---

## 🛠 Tech Stack

- **Framework**: Node.js + Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JsonWebToken (JWT) + Bcrypt
- **Validation**: Zod
- **Language**: TypeScript

---

## 📦 Project Setup

### 1. Clone the Repository
```bash
git clone <repository-link>
cd ScholaraSync
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory and add the following:
```env
PORT=3520
NODE_ENV=development
DATABASE_URL="postgresql://postgres:password@localhost:5437/scholara_sync?schema=public"

# JWT Secrets
JWT_ACCESS_SECRET="your_access_secret"
JWT_REFRESH_SECRET="your_refresh_secret"
JWT_ACCESS_SECRET_EXPIRESIN="1d"
JWT_REFRESH_SECRET_EXPIRESIN="30d"

# Password Reset
RESET_PASSWORD_TOKEN="your_reset_token_secret"
RESET_PASSWORD_TOKEN_EXPIRESIN="1h"
RESET_PASSWORD_LINK="http://localhost:3000/reset-password"

# Bcrypt
SALT_ROUND=12

# Email Settings
EMAIL="your_email@example.com"
APP_PASSWORD="your_app_password"

# Backend URL
BACKEND_URL="http://localhost:3520"

# Super Admin Credentials
SUPER_ADMIN_NAME="Super Admin"
SUPER_ADMIN_EMAIL="superadmin@gmail.com"
SUPER_ADMIN_PASSWORD="admin123"

```

### 4. Database Setup & Seeding
Ensure PostgreSQL is running, then execute:
```bash
# Apply migrations
npx prisma migrate dev

# Generate Prisma Client
npx prisma generate

# Seed 0.4 million records (Institutes, courses, students, results)
npx prisma db seed
```

### 5. Start the Server
```bash
npm run dev
```
The server will be available at `http://localhost:3520`.

---

## 🐳 Running with Docker

You can run the entire stack (App + Database) using Docker Compose.

### 1. Build and Start
```bash
docker compose up -d --build
```

### 2. Access the Application
The server will be available at `http://localhost:3520`.

### 3. Database Management
If you need to run migrations or seed data inside the container:
```bash
# Run migrations
docker compose exec app npx prisma migrate dev

# Seed data
docker compose exec app npx prisma db seed
```

---

## 🔐 Authentication Best Practices

ScholaraSync implements several security best practices for JWT:

1. **Short-Lived Access Tokens**: Prevents long-term abuse if a token is intercepted. (Default: 1 day)
2. **Secure Refresh Tokens**: Stored in `httpOnly` cookies to prevent XSS attacks. (Default: 30 days)
3. **Password Hashing**: Salted hashing using `bcryptjs` with 12 rounds for high security.
4. **Role-Based Access Control (RBAC)**: Fine-grained access control for ADMIN, STUDENT, and TEACHER roles.
5. **Input Validation**: All authentication requests are validated using Zod schemas to prevent injection and malformed data.
6. **Token Verification Middleware**: centralized middleware to ensure data integrity and user identity.

---

## 📊 Performance & Indexing

The project demonstrates significant performance improvements using database indexing.

### Indexing Strategy
- **`@@index([year])`** on Results and Courses for fast analytics.
- **`@@index([instituteId])`** on Students and Results for organizational reports.
- **`@unique`** on emails and codes for O(1) lookups.

### Before vs. After Optimization
- **Top Ranking Students**: Fetching 100k students and calculating averages in JS would take several seconds and high memory. Using `groupBy` and `_avg` in PostgreSQL reduces this to milliseconds.
- **Top Courses per Year**: Manual JS grouping of 100k records is inefficient. SQL-level aggregation ensures sub-second response times even under load.

---

## 🚀 API Testing with Postman

A pre-configured Postman collection is included in the root directory to help you test all API endpoints quickly.

### 1. Import the Collection
- Open **Postman**.
- Click the **Import** button.
- Select the `ScholaraSync.postman_collection.json` file from the project root.

### 2. Configure Environment (Optional but Recommended)
- Set up a Postman Environment with a `base_url` variable.
- Default value: `http://localhost:3520/api/v1`.

### 3. Authentication Flow
- Use the **Login** request first.
- The collection is set up to automatically handle the `accessToken` (ensure you check the "Tests" tab in Postman to see how it's stored in a variable).

---

## 📡 API Endpoints

### Auth & Users
- `POST /api/v1/user/register` - Create a student account
- `POST /api/v1/auth/login` - Authenticate and get tokens
- `GET /api/v1/user/my-profile` - Get logged-in user details

### Analytics
- `GET /api/v1/results/top-courses-per-year` - Get lead courses grouped by year
- `GET /api/v1/results/top-ranking-students` - Get the leaderboard based on average marks
- `GET /api/v1/results/institute/:instituteId` - Get all results for a specific institute

### CRUD (Example: Courses)
- `GET /api/v1/courses` - Fetch all courses (paginated)
- `POST /api/v1/courses` - Add a new course
- `PATCH /api/v1/courses/:id` - Update course details
- `DELETE /api/v1/courses/:id` - Delete a course

---

## 👥 Contributors
- **Md Sakib Al Hasan** - Lead Developer

Developer Contact: [mdsakibalhasanprogrammer1@gmail.com](mailto:mdsakibalhasanprogrammer1@gmail.com)  
