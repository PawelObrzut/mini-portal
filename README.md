# Mini-portal
This is an example of a simple fullstack web application based on Node.js + React. The goal is to present a robust solution for registering and logging a user that is then able to perorm CRUD operations saved to a database

---
# Tech Stack
 - Node.j (v.26.14.0)
 - Express.js
 - React
 - SQLite [better-sqlite3](https://github.com/WiseLibs/better-sqlite3/blob/HEAD/docs/api.md#new-databasepath-options)

---
# Project structure
```
mini-portal/
├── client/
├── server/
└── README.md
```

---
# Testing
For unit and integration testing a **Vitest** library is implemented for this project. It is a convienient solution for testing both backend and frontend layers of this application.
HTTP testing is supplemented with **Supertest** library. 

execute test suits with the following command:
```
npm test
```