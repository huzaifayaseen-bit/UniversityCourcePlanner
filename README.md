# Course Planner

Full-stack Course Planner app built with Next.js, PostgreSQL, and Prisma.

The original Express backend files are still kept in `src/` during the conversion. The main app now runs through Next.js, and the API routes live under `app/api`.

## Tech Stack

- Next.js
- React
- PostgreSQL
- Prisma ORM
- Express.js kept temporarily for reference/backward compatibility

## Project Structure

```text
.
├── app
│   ├── api
│   │   ├── courses
│   │   └── users
│   ├── globals.css
│   ├── layout.js
│   └── page.js
├── lib
│   └── prisma.js
├── prisma
│   ├── migrations
│   ├── schema.prisma
│   └── seed.js
├── src
│   ├── routes
│   ├── prismaClient.js
│   └── server.js
├── .env.example
├── next.config.js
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

### 3. Create or reuse the PostgreSQL database

Use the same PostgreSQL database from Phase 1. The Prisma schema and existing migration were kept intact.

### 4. Run Prisma migration

If your database already has the migration applied, you do not need to run it again. For a fresh database, run:

```bash
npm run prisma:migrate -- --name init
```

### 5. Seed sample data

```bash
npm run seed
```

### 6. Start the Next.js app

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Next.js API Endpoints

### Users

- `POST /api/users`
- `GET /api/users`

### Courses

- `POST /api/courses`
- `GET /api/courses`
- `GET /api/courses/:courseId`

### Course Prerequisites

- `POST /api/courses/:courseId/prerequisites`
- `GET /api/courses/:courseId/prerequisites`

### User Schedule

- `POST /api/users/:userId/schedule`
- `GET /api/users/:userId/schedule`
- `DELETE /api/users/:userId/schedule/:courseId`

## Frontend

The home page lets you:

- View courses from the database.
- Select a student.
- Add courses to the selected student's schedule.
- Remove courses from the selected student's schedule.

Seed data includes a sample user:

```text
student@example.com
```

## Temporary Express Scripts

The old Express backend has not been deleted yet.

```bash
npm run express:dev
npm run express:start
```

Use the Next.js scripts for the converted full-stack app:

```bash
npm run dev
npm run build
npm start
```
