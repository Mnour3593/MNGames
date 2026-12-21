# MNGames

MNGames is a clean, Epic Games Store/IGDB-inspired game and hardware e-commerce demo built for educational use. It supports digital game licenses, physical games, consoles, controllers, and related catalog items. It is not a commercial store; all product names, trademarks, and artwork belong to their respective owners.

## Tech stack

- **Frontend:** React, Vite, JavaScript, Material UI, React Router, Axios, Firebase Authentication
- **Backend:** Java 17, Spring Boot 3, Spring Security, Spring Data JPA, Firebase Admin SDK
- **Database:** PostgreSQL
- **Build:** Maven

## Repository layout

```text
MNGames/
├── Report.pdf
└── SourceCode/
    ├── frontend/
    ├── backend/
    └── database/
        ├── schema.sql
        ├── seed.sql
        └── ecommdb_backup.dump
```

## Local setup

### 1. Create and populate PostgreSQL

Create a PostgreSQL database named `ecommdb`, then choose one import method.

From `SourceCode/database/`:

```bash
psql -U postgres -d ecommdb -f schema.sql
psql -U postgres -d ecommdb -f seed.sql
```

Alternatively, restore the provided backup:

```bash
pg_restore -U postgres -d ecommdb --clean --if-exists ecommdb_backup.dump
```

The backend defaults to `jdbc:postgresql://localhost:5432/ecommdb` with PostgreSQL user `postgres` and password `postgres`. Override these defaults with `DATABASE_URL`, `DATABASE_USERNAME`, and `DATABASE_PASSWORD` if needed.

### 2. Configure Firebase

Frontend:

```bash
cd SourceCode/frontend
cp .env.example .env
```

Fill `.env` with your Firebase web app values for `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, and `VITE_FIREBASE_APP_ID`. The optional API base URL defaults to `http://localhost:8080/api`.

Backend:

Place your Firebase Admin service-account credential JSON at:

```text
SourceCode/backend/firebase-service-account.json
```

The backend reads this path from `firebase.credentials.path`, or from the `FIREBASE_CREDENTIALS_PATH` environment variable. Keep credential files out of version control and do not commit real keys or secrets.

### 3. Promote a user to `ADMIN`

Register and sign in through the app so the user's row is created. Then run this SQL in PostgreSQL with your registered email:

```sql
UPDATE users
SET role = 'ADMIN'
WHERE lower(email) = lower('<registered-email>');
```

Sign out and sign back in so the updated role is loaded.

### 4. Run the backend

Open `SourceCode/backend` in IntelliJ IDEA as a Maven project and run `com.store.StoreApplication`, or use Maven from `SourceCode/backend`:

```bash
mvn spring-boot:run
```

The API runs at `http://localhost:8080`.

### 5. Run the frontend

```bash
cd SourceCode/frontend
npm install
npm run dev
```

Open the local URL printed by Vite.

## Features

| Area | Included |
|---|---|
| Storefront | Product search, category tabs, responsive catalog grid, stock indicators |
| Product pages | Product details, platform/genre metadata, media, stock status, Q&A |
| Cart and checkout | Cart quantity management, server-priced checkout, mock digital keys |
| Orders | Signed-in transaction history with quantities, prices, and digital keys |
| Authentication | Firebase email/password registration and login |
| Administration | Add products, modify stock, and answer customer questions |

## REST API summary

All authenticated requests require `Authorization: Bearer <Firebase ID token>`.

| Method | Endpoint | Access |
|---|---|---|
| `POST` | `/api/auth/sync` | Authenticated |
| `GET` | `/api/auth/me` | Authenticated |
| `GET` | `/api/products` | Public; supports `category`, `search`, `platform`, and `genre` filters |
| `GET` | `/api/products/{id}` | Public |
| `GET` | `/api/products/{productId}/questions` | Public |
| `POST` | `/api/products/{productId}/questions` | Authenticated |
| `POST` | `/api/orders` | Authenticated |
| `GET` | `/api/orders/my` | Authenticated |
| `POST` | `/api/admin/products` | `ADMIN` |
| `PATCH` | `/api/admin/products/{id}/stock` | `ADMIN` |
| `GET` | `/api/admin/questions` | `ADMIN` |
| `PATCH` | `/api/admin/questions/{id}/answer` | `ADMIN` |
