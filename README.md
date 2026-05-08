# Course Planner Backend

Phase 1 backend/database project for a Course Planner app.

## Tech Stack

- Node.js
- Express.js
- PostgreSQL
- Prisma ORM

## Project Structure

```text
.
├── prisma
│   ├── schema.prisma
│   └── seed.js
├── src
│   ├── routes
│   │   ├── courseRoutes.js
│   │   └── userRoutes.js
│   ├── prismaClient.js
│   └── server.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Database Models

- `User`: stores app users.
- `Course`: stores course catalog information.
- `CoursePrerequisite`: connects a course to another course required before it.
- `ScheduleCourse`: connects users to courses in their planned schedule.

## Setup Instructions

### 1. Install dependencies

```bash
npm install
```

### 2. Create the environment file

Copy `.env.example` to `.env`.

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Update `DATABASE_URL` in `.env` with your PostgreSQL username, password, host, port, and database name.

Example:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/course_planner?schema=public"
PORT=3000
```

### 3. Create the PostgreSQL database

Create a PostgreSQL database named `course_planner`, or change the database name in `.env`.

### 4. Run Prisma migration

```bash
npm run prisma:migrate -- --name init
```

### 5. Seed sample data

```bash
npm run seed
```

### 6. Start the server

For development:

```bash
npm run dev
```

For normal start:

```bash
npm start
```

The API runs at:

```text
http://localhost:3000
```

## API Endpoints

### Users

Create a user:

```http
POST /api/users
```

Body:

```json
{
  "name": "Alice Student",
  "email": "alice@example.com"
}
```

Get all users:

```http
GET /api/users
```

### Courses

Create a course:

```http
POST /api/courses
```

Body:

```json
{
  "code": "CS401",
  "title": "Operating Systems",
  "description": "Processes, memory, filesystems, and concurrency.",
  "credits": 3
}
```

Get all courses:

```http
GET /api/courses
```

Get one course:

```http
GET /api/courses/:id
```

### Course Prerequisites

Add a prerequisite:

```http
POST /api/courses/:courseId/prerequisites
```

Body:

```json
{
  "prerequisiteId": 1
}
```

Get prerequisites for a course:

```http
GET /api/courses/:courseId/prerequisites
```

### User Schedule

Add a course to a user's schedule:

```http
POST /api/users/:userId/schedule
```

Body:

```json
{
  "courseId": 1,
  "term": "Fall 2026"
}
```

Get a user's schedule:

```http
GET /api/users/:userId/schedule
```

Remove a course from a user's schedule:

```http
DELETE /api/users/:userId/schedule/:courseId
```

## Seed Courses

The seed file adds these sample courses:

- CS101 Introduction to Programming
- CS102 Object-Oriented Programming
- CS201 Data Structures
- CS202 Discrete Mathematics
- CS301 Algorithms
- CPE210 Digital Logic Design
- CPE310 Computer Organization
- CS350 Database Systems
