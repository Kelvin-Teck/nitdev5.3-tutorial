# nitdev5.3-tutorial

A small e-commerce REST API built with **Node.js, Express, Sequelize and PostgreSQL**.
It covers the two core pieces of a store: products and users (registration + login).

## Folder structure

```
nitdev5.3-tutorial/
├── config/
│   └── db.js          # Sequelize connection, reads settings from .env
├── models/
│   ├── product.js     # Product table (price, stock, images, etc.)
│   └── user.js        # User table (username, email, hashed password)
├── routes/
│   ├── product.js     # Product endpoints
│   └── user.js        # Auth endpoints (register / login)
├── index.js           # App entry point: mounts routers, connects to the DB
├── package.json
├── .env.example       # Template for the local .env file
└── .env               # Local secrets (git-ignored, not committed)
```

## How it fits together

1. `index.js` starts Express, mounts both routers under `/api`, then connects
   to PostgreSQL and creates the tables (`sequelize.sync({ alter: true })`) before serving requests.
2. A request like `GET /api/products` hits `routes/product.js`.
3. The route uses a model from `models/` to read or write rows.
4. The model uses the shared connection in `config/db.js` to talk to PostgreSQL.

## Getting started

```bash
npm install
cp .env.example .env   # then fill in your Postgres credentials
npm run dev            # starts nodemon on http://localhost:5000
```

Requirements:

- Node.js 18+
- A running PostgreSQL server
- A database named `nitdev-5.3`

> `config/db.js` reads its connection settings from `.env` via `dotenv`.
> Copy `.env.example` to `.env` and adjust the values for your machine.
> `.env` is git-ignored and must never be committed.

## API

All routes are mounted under `/api`.

### Products

| Method | Path                  | What it does                         |
| ------ | --------------------- | ------------------------------------ |
| GET    | `/api/products`       | List products                        |
| GET    | `/api/products/featured` | List featured products            |
| GET    | `/api/product/:id`    | Get one product by id                |
| POST   | `/api/add-product`    | Create a product                     |
| PATCH  | `/api/product/:id`    | Update a product                     |
| DELETE | `/api/product/:id`    | Delete a product                     |

### Auth

| Method | Path                 | What it does                              |
| ------ | -------------------- | ----------------------------------------- |
| POST   | `/api/auth/register` | Create a user (password is bcrypt-hashed) |
| POST   | `/api/auth/login`    | Check credentials, return a JWT           |

## Notes

- Passwords are hashed with **bcrypt**; never store plain text.
- Login returns a **JWT** signed with `jwt-secret`, valid for 5 minutes.
- `.env` is git-ignored. It exists for local configuration and should never be committed.
