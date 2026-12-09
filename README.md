# Mini-portal

A simple full-stack web application built with **Node.js, Express.js, React and SQLite**.

The project demonstrates a basic user authentication system and personal note management. Users can register, log in and perform CRUD operations on their own notes.

The main goal is to demonstrate practical backend development, REST API design, database integration, authentication, and automated testing.

## Tech Stack

| Technology | Purpose |
|---|---|
| [Node.js](https://nodejs.org/) (v26.14.0) | JavaScript runtime for the backend |
| [Express.js](https://expressjs.com/) | Backend framework for REST API endpoints and middleware |
| [React](https://react.dev/) | Component-based frontend library |
| [SQLite](https://www.sqlite.org/) | Lightweight relational database |
| [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) | Synchronous SQLite database driver |
| [TypeScript](https://www.typescriptlang.org/) | Static typing for more reliable and maintainable code |
| [Zod](https://zod.dev/) | Runtime validation of incoming request data |
| [Vitest](https://vitest.dev/) | Unit and integration testing |
| [Supertest](https://github.com/ladjs/supertest) | HTTP endpoint testing |

### Some implementation decisions

- **Session-based authentication:** Express sessions are used to maintain authenticated users. Session data is persisted in SQLite using Knex, a SQL query builder, and connect-session-knex, which provides the session store integration for Express.
- **Password security:** Passwords are hashed using [bcrypt](https://github.com/kelektiv/node.bcrypt.js) rather than stored as plain text.
- **Input validation:** Zod validates incoming request data before it reaches the database layer.
- **Database access:** better-sqlite3 provides a straightforward API for executing SQL statements without introducing an ORM.

## Features

### Authentication
- User registration (email and password).
- User login and logout.
- Password hashing with bcrypt.
- Persistent sessions using a database-backed session store.
- Protected API endpoints.

### Notes
Authenticated users can:
- Create a note.
- Retrieve all their notes.
- Retrieve a single note.
- Update an existing note.
- Delete a note.

Each note belongs to a specific user. Database queries enforce ownership, preventing users from accessing or modifying other users' notes.

## Project structure

```text
mini-portal/
├── client/                 # React frontend
├── server/                 # Express backend
│   ├── data/
│   │   └── mini-portal.db  # SQLite database
│   ├── src/
│   │   ├── controllers/
│   │   ├── db/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── types/
│   ├── tests/
│   ├── .env                # !!
│   ├── package.json
│   └── tsconfig.json
└── README.md
```
!! [Getting started – Configure environment variables](#3-configure-environment-variables)

## Database

The application uses SQLite through the [better-sqlite3](https://github.com/WiseLibs/better-sqlite3/blob/HEAD/docs/api.md) library.

One important characteristic of better-sqlite3 is that its database operations are **synchronous**. Unlike many database libraries, these operations do not return Promises.

The library provides different methods depending on the expected result like `.run() .get() .all()` that are being used withing this project.

## Database schema
### `users`

Stores registered user accounts.

| Column | Type | Description |
|---|---|---|
| `id` | INTEGER | Primary key |
| `email` | TEXT | User email address (unique, case-insensitive) |
| `password_hash` | TEXT | Hashed password |
| `created_at` | TEXT | Account creation timestamp |

### `notes`

Stores notes created by users.

| Column | Type | Description |
|---|---|---|
| `id` | INTEGER | Primary key |
| `user_id` | INTEGER | Foreign key referencing `users.id` |
| `title` | TEXT | Note title (required) |
| `content` | TEXT | Note content (optional) |
| `category` | TEXT | Note category (optional) |
| `created_at` | TEXT | Note creation timestamp |
| `updated_at` | TEXT | Last modification timestamp |

### Relationships

- One user can have multiple notes (one-to-many relationship).
- Each note belongs to exactly one user.
- Deleting a user automatically deletes their notes through `ON DELETE CASCADE`.
- An index on `notes.user_id` improves queries that retrieve notes belonging to a specific user.

## Testing

The backend uses **Vitest** for unit and integration testing.

[Supertest](https://github.com/ladjs/supertest) is used to test HTTP endpoints without having to run a separate server process.

The tests cover:
- Database initialization and operations.
- Request validation.
- Authentication and session handling.
- Notes CRUD operations.
- User ownership and access restrictions.

To execute the backend test suite:

```bash
cd server
npm test
```

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) v26.14.0 or a compatible version.
- npm (included with Node.js).
- Git.

### 1. Clone the repository

```bash
git clone <repository-url>
cd mini-portal
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure environment variables

Create a `.env` file in the `server/` directory.

At minimum, configure the session secret:

```env
SESSION_SECRET=your-secret-value
```

Use a strong, randomly generated secret. Do not commit your `.env` file to Git.

### 4. Start the backend in development mode

```bash
npm run dev
```

The backend will start using `tsx watch`, which automatically restarts the application when source files change.
