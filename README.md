# Mini-portal

A simple full-stack web application built with **Node.js, Express.js, React and SQLite**.

The project demonstrates a user authentication system and personal note management. Users can register, log in and manage their own notes through a React-based frontend.

The main goal is to demonstrate practical full-stack development, REST API design, database integration, session-based authentication, frontend state management, form validation, and automated testing.

## Tech Stack

| Technology | Purpose |
|---|---|
| [Node.js](https://nodejs.org/) (v26.14.0) | JavaScript runtime for the backend |
| [Express.js](https://expressjs.com/) | Backend framework for REST API endpoints and middleware |
| [React](https://react.dev/) | Component-based frontend library |
| [Vite](https://vite.dev/) | Frontend development server and build tool |
| [TypeScript](https://www.typescriptlang.org/) | Static typing for more reliable and maintainable code |
| [SQLite](https://www.sqlite.org/) | Lightweight relational database |
| [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) | Synchronous SQLite database driver |
| [Knex](https://knexjs.org/) | SQL query builder used by the session store |
| [connect-session-knex](https://github.com/knex/connect-session-knex) | Database-backed session store for Express |
| [Material UI](https://mui.com/) | UI component library and theming |
| [React Router](https://reactrouter.com/) | Client-side routing and protected routes |
| [TanStack Query](https://tanstack.com/query) | Server-state management, caching and mutations |
| [React Hook Form](https://react-hook-form.com/) | Form state management |
| [Zod](https://zod.dev/) | Runtime validation of incoming request data and frontend forms |
| [@hookform/resolvers](https://github.com/react-hook-form/resolvers) | Integration between React Hook Form and Zod |
| [bcrypt](https://github.com/kelektiv/node.bcrypt.js) | Password hashing |
| [Vitest](https://vitest.dev/) | Unit and integration testing |
| [Supertest](https://github.com/ladjs/supertest) | HTTP endpoint testing |

### Implementation decisions

- **Session-based authentication:** Express sessions are used to maintain authenticated users. Session data is persisted in SQLite using Knex and connect-session-knex.
- **Password security:** Passwords are hashed using bcrypt rather than stored as plain text.
- **Input validation:** Zod validates incoming request data before it reaches the database layer and validates frontend form input.
- **Database access:** better-sqlite3 provides a straightforward API for executing SQL statements without introducing an ORM.
- **Frontend architecture:** React components are organized around application pages, reusable UI components, API communication, context and validation schemas.
- **Server-state management:** TanStack Query handles API requests, caching, loading and error states, mutations and cache invalidation.
- **Authentication state:** A shared React context exposes the current user and authentication actions throughout the application.
- **API communication:** The frontend communicates with the backend using the Fetch API. Session cookies are included in requests using `credentials: "include"`.

## Features

### Authentication

- User registration (email and password).
- User login and logout.
- Password hashing with bcrypt.
- Persistent sessions using a database-backed session store.
- Protected API endpoints.
- Protected frontend dashboard with automatic redirection of unauthenticated users.

### Notes

The backend provides the following operations:

- Create a note.
- Retrieve all notes belonging to a user.
- Retrieve a single note.
- Update an existing note.
- Delete a note.

The frontend currently supports:

- Displaying the authenticated user's notes on the dashboard.
- Creating notes with a title, optional content and optional category.
- Deleting notes with a confirmation dialog.
- Displaying note categories and creation dates.

Each note belongs to a specific user. Database queries enforce ownership, preventing users from accessing or modifying other users' notes.

### User interface

- Responsive layouts built with Material UI.
- Light and dark theme switching.
- Reusable components and form dialogs.
- Form validation with React Hook Form and Zod.
- Loading and error feedback for asynchronous operations.

## Project structure

```text
mini-portal/
├── client/                 # React frontend
│   ├── src/
│   │   ├── api/            # Backend API communication
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # Shared application context
│   │   ├── pages/          # Application pages
│   │   ├── schema/         # Frontend validation schemas
│   │   └── types/          # TypeScript types
│   ├── .env                # Frontend environment variables
│   ├── package.json
│   └── tsconfig.json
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
│   ├── .env                # Backend environment variables
│   ├── package.json
│   └── tsconfig.json
└── README.md
```

## Database

The application uses SQLite through the [better-sqlite3](https://github.com/WiseLibs/better-sqlite3/blob/HEAD/docs/api.md) library.

One important characteristic of better-sqlite3 is that its database operations are **synchronous**. Unlike many database libraries, these operations do not return Promises.

The library provides different methods depending on the expected result, such as `.run()`, `.get()` and `.all()`, which are used throughout this project.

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

## API endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in |
| POST | `/api/auth/logout` | Log out |
| GET | `/api/auth/me` | Retrieve the currently authenticated user |

### Notes

All notes endpoints require authentication.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/notes` | Retrieve all user's notes |
| GET | `/api/notes/:id` | Retrieve a single note |
| POST | `/api/notes` | Create a note |
| PUT | `/api/notes/:id` | Update a note |
| DELETE | `/api/notes/:id` | Delete a note |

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

### 3. Configure backend environment variables

Create a `.env` file in the `server/` directory.

At minimum, configure the session secret:

```env
SESSION_SECRET=your-secret-value
```


### 4. Start the backend

From the `server/` directory:

```bash
npm run dev
```

The backend will start using `tsx watch`, which automatically restarts the application when source files change.

### 5. Install frontend dependencies

Open a second terminal and navigate to the frontend directory:

```bash
cd client
npm install
```

### 6. Configure frontend environment variables

Create a `.env` file in the `client/` directory:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

This variable defines the base URL used by the frontend to communicate with the backend API.


### 7. Start the frontend

From the `client/` directory:

```bash
npm run dev
```

Vite will start the frontend development server. Open the local URL displayed in the terminal (by default, `http://localhost:5173`).

### 8. Production builds

To build and run the backend:
```
cd server
npm run build
npm start
```
To build and preview the frontend:
```
cd client
npm run build
npm start
```
The frontend production build is served locally using Vite Preview (by default, `http://localhost:4173`). 