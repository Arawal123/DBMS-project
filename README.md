# ClaimLens DBMS Workflow Studio

A production-style full-stack DBMS course project based on the DA1 schema for an **Online Claim Fact-Checking Workflow System**, now adapted for **Oracle Database + SQL*Plus**.

The app is intentionally SQL-forward:

- Every major workflow action exposes the exact SQL query used.
- The frontend includes a dedicated SQL Query Runner.
- Search, joins, inserts, updates, and verdict workflows are easy to demonstrate in viva.
- The UI is designed as a polished dark SaaS dashboard rather than a plain CRUD project.

## Folder Structure

```text
DBMS project/
├─ database/
│  ├─ schema.sql
│  └─ seed.sql
├─ frontend/
│  ├─ .env.example
│  ├─ index.html
│  ├─ package.json
│  ├─ postcss.config.js
│  ├─ tailwind.config.js
│  ├─ vite.config.js
│  └─ src/
│     ├─ App.jsx
│     ├─ index.css
│     ├─ main.jsx
│     ├─ components/
│     │  ├─ layout/
│     │  └─ ui/
│     ├─ lib/
│     └─ pages/
├─ server/
│  ├─ .env.example
│  ├─ package.json
│  └─ src/
│     ├─ app.js
│     ├─ index.js
│     ├─ config/
│     ├─ controllers/
│     ├─ middleware/
│     ├─ queries/
│     ├─ routes/
│     ├─ services/
│     └─ utils/
├─ .env.example
├─ .gitignore
├─ package.json
└─ README.md
```

## Implemented Database Tables

The Oracle schema includes the DA1 entities plus the multivalued phone table required by the relational conversion:

- `SUBMITTER`
- `SUBMITTER_PHONE`
- `TOPIC_CATEGORY`
- `CLAIM`
- `CLAIM_TAG`
- `SOURCE`
- `EVIDENCE`
- `EVIDENCE_SNIPPET`
- `REVIEWER`
- `REVIEW_ROUND`
- `REVIEW_VOTE`
- `FINAL_VERDICT`

## Features Implemented

### Core Workflow

- Add/register submitter
- Create claim
- Add tags to a claim
- Add source
- Add evidence
- Add evidence snippet
- Create review round
- Cast review vote
- Publish final verdict

### Claim Retrieval and Search

- View all claims
- Search claims by topic
- Search claims by tag
- Search claims by status
- Search claims by date range
- View deep claim details with joined relational data

### SQL-Centric Demo Features

- Visible SQL panels on all major pages
- Dedicated SQL Query Runner page
- Raw SQL execution through backend only
- Immediate result tables for `SELECT`
- Affected-row summaries for `INSERT`, `UPDATE`, and `DELETE`
- Graceful error handling for invalid or blocked SQL

## UI Pages

- Dashboard
- Submitter Management
- Claim Creation
- Evidence Management
- Review Workflow
- Claim Explorer
- SQL Query Runner
- Not Found page

## Tech Stack

### Frontend

- React
- Vite
- Tailwind CSS
- Framer Motion
- Lucide React
- Sonner for polished toast notifications

### Backend

- Node.js
- Express.js
- oracledb
- dotenv
- cors

### Database

- Oracle Database
- SQL*Plus

## API Overview

Implemented endpoints include:

- `GET /api/health`
- `GET /api/dashboard`
- `GET /api/meta/bootstrap`
- `GET /api/submitters`
- `POST /api/submitters`
- `GET /api/claims`
- `POST /api/claims`
- `GET /api/claims/:id`
- `POST /api/claims/:id/tags`
- `GET /api/sources`
- `POST /api/sources`
- `GET /api/evidence`
- `POST /api/evidence`
- `POST /api/evidence-snippets`
- `GET /api/review-rounds`
- `POST /api/review-rounds`
- `POST /api/review-votes`
- `POST /api/final-verdicts`
- `GET /api/search/claims`
- `POST /api/sql/execute`

## How SQL Is Made Visible In The Frontend

This is a major part of the project design.

1. Every predefined workflow API returns either `sql` or `queries` metadata.
2. That metadata includes:
   - a title
   - the SQL statement
   - parameter values
   - a short explanation
3. Each major page renders that information inside a styled `SqlPanel` component.
4. The SQL Query Runner page displays the exact entered query, execution result, and any error message.

This makes the database logic visible during every demo interaction.

## Backend Structure Notes

- `config/db.js`: reusable Oracle connection pool
- `queries/`: SQL catalog for each feature area
- `controllers/`: request handling and validation
- `routes/`: endpoint definitions
- `services/dbService.js`: common query/transaction helpers
- `utils/safeSql.js`: raw query runner safety checks
- `middleware/errorHandler.js`: centralized friendly errors

## Query Runner Safety Rules

The SQL runner allows only:

- `SELECT`
- `INSERT`
- `UPDATE`
- `DELETE`

The backend rejects:

- multiple statements
- SQL comments
- `DROP`
- `TRUNCATE`
- `ALTER`
- `GRANT`
- `REVOKE`
- `CREATE USER`
- `CREATE DATABASE`
- `CREATE TABLE`
- `SHUTDOWN`
- `LOCK`
- `UNLOCK`
- `OUTFILE`
- `INFILE`
- and other restricted administrative patterns

## Setup Instructions

### 1. Install dependencies

From the project root:

```bash
npm install
npm install --prefix server
npm install --prefix frontend
```

### 2. Create environment files

Copy:

- `server/.env.example` to `server/.env`
- `frontend/.env.example` to `frontend/.env`

Fill your Oracle password and connect string in `server/.env`.

### 3. Create and seed the Oracle database

Option A: SQL*Plus

```bash
sqlplus system/your_password@localhost/XEPDB1 @database/schema.sql
sqlplus system/your_password@localhost/XEPDB1 @database/seed.sql
```

Use the same connect string you already use in SQL*Plus if it differs from `localhost/XEPDB1`.

Option B: SQL Developer / Oracle tool of choice

1. Open `database/schema.sql` and run it.
2. Open `database/seed.sql` and run it.

### 4. Start the backend

```bash
npm run dev --prefix server
```

The backend runs on `http://localhost:4000`.

### 5. Start the frontend

In a new terminal:

```bash
npm run dev --prefix frontend
```

The frontend runs on `http://localhost:5173`.

### 6. Optional root command

If dependencies are installed, you can also run both together from the root:

```bash
npm run dev
```

## Dashboard Demo Tips

For viva, a clean demo flow is:

1. Open the dashboard and explain the schema-driven workflow.
2. Register a submitter.
3. Create a claim.
4. Add evidence and snippets.
5. Open a review round and cast votes.
6. Publish a final verdict.
7. Search claims in Claim Explorer.
8. Open the SQL Query Runner and execute a safe live query.

## Example Screenshot Placeholders

Replace this section with your own screenshots before submission:

- `screenshots/dashboard.png`
- `screenshots/submitters.png`
- `screenshots/claim-creation.png`
- `screenshots/evidence.png`
- `screenshots/review-workflow.png`
- `screenshots/explorer.png`
- `screenshots/sql-runner.png`

## Common Troubleshooting

### Oracle login or connect-string errors

- Check `DB_USER`, `DB_PASSWORD`, and `DB_CONNECT_STRING` in `server/.env`
- Ensure Oracle Database is running
- Confirm the schema objects were created from `database/schema.sql`

### Frontend cannot reach backend

- Confirm backend is running on `http://localhost:4000`
- Check `frontend/.env` has `VITE_API_BASE_URL=http://localhost:4000/api`
- Verify `CLIENT_URL=http://localhost:5173` in `server/.env`

### Foreign key errors during form submission

- Import `seed.sql` so dropdown data exists
- Make sure selected submitters, topics, claims, sources, rounds, and reviewers are valid

### Duplicate entry errors

- Emails in `SUBMITTER` and `REVIEWER` are unique
- `FINAL_VERDICT` allows only one verdict per claim
- `REVIEW_VOTE` allows only one vote per reviewer per round
- `CLAIM_TAG` prevents duplicate tag values per claim

### SQL runner blocks your query

- Use only one statement
- Remove comments
- Use only `SELECT`, `INSERT`, `UPDATE`, or `DELETE`
- Avoid restricted administrative commands

### Empty tables in the UI

- Ensure both `schema.sql` and `seed.sql` were imported
- Refresh the page after successful inserts
- Check backend terminal logs for Oracle connection problems

## Submission Readiness

This project is structured to be easy to explain:

- schema is aligned to DA1
- joins are explicit
- multivalued attributes are normalized
- weak/associative entities are demonstrated
- SQL is visible for every major feature
- the UI is polished enough for faculty evaluation

## Suggested Next Submission Steps

Before final DA3 submission:

1. Run the project locally once with your Oracle credentials configured.
2. Capture screenshots from each major page.
3. Export a short screen recording for your own demo practice.
4. Keep `database/schema.sql`, `database/seed.sql`, and this `README.md` in your submission folder.
