# CodeArena — The Coding Battle

Local full-stack coding platform with the original dark neon gaming dashboard, authentication, persistent coding challenges, individual Python/C/C++ leaderboards, practice XP, badges, daily missions and private 1 vs 1 rooms. This package contains source code for local development; it is not deployed.

## Quick start (Windows / VS Code)

1. Extract the ZIP. Open the CodeArena folder in VS Code.
2. Install Node.js **22.13 or newer** (Node 24 LTS recommended). Verify:

       node -v
       npm -v

3. Open a terminal in the extracted CodeArena folder and run:

       npm start

4. Open **http://localhost:3000** in your browser. Click Create account and choose a unique handle.

**No npm install or separate database installation is required for SQLite mode.** Node serves the frontend and REST API on one local origin. SQLite is built into supported Node versions. The database initializes and seeds on startup if missing. Do not open frontend/index.html directly; the API is required.

The archive includes an empty-user, seeded SQLite database at database/codearena.sqlite. Users, drafts, progress, sessions, scores and battles are stored locally. There is no default account or password.

If port 3000 is occupied, copy .env.example to .env and change PORT to 3001 before starting. Stop the local server with Ctrl+C. For development auto-reload, use npm run dev.

## Project structure

    CodeArena/
    ├── frontend/
    │   ├── index.html       Responsive application shell
    │   ├── style.css        Gaming theme and layouts
    │   ├── app.js           Interactive frontend and API calls
    │   └── assets/          Original generated hero art and local fonts
    ├── backend/
    │   ├── server.mjs       REST API, authentication, scoring, battles
    │   ├── db.mjs           SQLite / optional PostgreSQL adapter
    │   ├── judge.mjs        Isolated Judge0 API client
    │   ├── seed.mjs         Language, problem and test seeding
    │   └── tests/           HTTP integration tests
    ├── database/
    │   ├── schema.sql       Shared relational schema
    │ ├── seed-data.mjs 14 curated starter challenges and test data
    │   ├── codearena.sqlite Pre-seeded SQLite database, no users
    │   └── docker-compose.yml Optional local PostgreSQL container
    ├── .env.example         Local configuration, no real secrets
    ├── .gitignore
    ├── package.json
    └── README.md

## Technology choices

This package preserves the original dashboard built in HTML, CSS and JavaScript. It uses the native Node.js HTTP server and native SQLite instead of requiring React, Express, Prisma or a separate database before your first run. PostgreSQL is supported as an optional configured database using the pg driver. The same SQL schema and application queries are used, with an adapter for PostgreSQL parameter syntax.

The application is not an implementation of every proposed technology in the planning PDFs. Battles use authenticated HTTP polling instead of Socket.IO/Redis. Node's scrypt password hashing and revocable opaque server-side sessions replace JWT/bcrypt. Only accepted code judgments count toward competitive leaderboard positions.

## Database setup — PostgreSQL (optional)

SQLite is the tested default. To use PostgreSQL:

1. Start PostgreSQL, or run the included development container (if Docker Desktop is installed):

       docker compose -f database/docker-compose.yml up -d

2. In the main CodeArena folder, install the optional pg driver:

       npm install

3. Copy .env.example to .env. Set the database URL to your PostgreSQL connection string. With the example local development container:

       DATABASE_URL=postgresql://codearena:local_development_only@localhost:5432/codearena

   Use your own credentials and proper TLS for any non-local DB.
4. Run npm run db:seed or just npm start. The adapter creates the schema and seeds the starter problems. SQLite and PostgreSQL are separate; switching does not migrate user records.
5. Visit http://localhost:3000/api/health to verify the selected database.

The PostgreSQL adapter and schema are supplied, but a running PostgreSQL instance was not available during testing. PostgreSQL integration has not been validated against a live database.

### Schema

- users, sessions: accounts, salted password hashes and hashed revocable session tokens.
- languages, questions, test_cases: challenge bank and public/hidden tests.
- submissions, solves: verdicts, unique (user, problem, language) accepts and ranked XP.
- quiz_attempts, drafts: persistent practice XP and solution drafts.
- battles: room codes, members, timer and winner.

Seed rows are idempotent. Keep the database private because it contains personal information after signups. Back up with SQLite-aware tools or copy it only after stopping the server.

## Real Python, C, C++, JavaScript and Java execution

The editor, hints, public examples, quizzes and saved drafts work without a judge. To execute source code, configure **a separately hosted, appropriately secured Judge0 instance**.

1. Copy .env.example to .env and fill in JUDGE0_URL, the optional API key and its header.
2. Check the selected judge instance's /languages list and configure the language IDs if different from the supplied examples.
3. Restart CodeArena. Settings shows whether the judge endpoint is configured.
4. Write a complete stdin/stdout program. Run examples checks the public examples and shows output without awarding XP; Submit code checks all tests. The server sends source and tests to the remote judge and records Accepted / Wrong Answer / Compilation Error / Runtime Error / Time Limit Exceeded.
5. Ranked XP is awarded only once per unique accepted problem and language. Hidden test input/output stays server-side.

Never run player source code directly on the API host via child processes, eval or shell. The judge is a separate trust boundary. Its administrator must enforce isolation, restricted networking, CPU/memory/output limits, credentials and capacity quotas. This ZIP does not include a hardened Judge0 deployment, and real external judge execution was not tested. Tests use a clearly labelled fake runner solely inside the integration test; production never uses it.

## Player features and scoring

- 14 curated starter challenges across Python, C, C++, JavaScript and Java. Older databases may retain generated placeholder records, but they are excluded from the playable catalog. Past XP and leaderboard results from those records are preserved.
- Correct practice quiz: 20 practice XP once per question; it never increments ranked solves.
- First accepted solution: 20 / 50 / 100 ranked XP for Easy / Medium / Hard. Unique solve constraint prevents repeat points.
- Global and per-language rankings sort by unique accepted solves, ranked XP, earliest latest accepted time, and handle. The seven-day filter uses accepted timestamps.
- Levels increase every 250 XP. Leagues: Bronze, Silver (500+), Gold (1500+), Platinum (3000+), Diamond (5000+), Code Legend (10000+).
- Daily missions count UTC calendar days. The starter challenge bank can be expanded by an admin.
- Private battle: two authenticated players, one shared challenge, ten-minute server deadline and first fully accepted submission before the deadline wins. The UI polls server status. No winner is possible without Judge0.
- Try multiplayer on your computer using separate browser profiles (or one normal and one incognito window). Register two accounts, create a room in one and join using the room code in the other. LAN use requires additional secure network setup.

## Administrator (optional)

Set ADMIN_EMAIL and a strong private ADMIN_SETUP_KEY in .env **before** registering that email. Enter the setup key on the signup form. Administrators can add challenges, four quiz options, a correct quiz answer and 2–5 tests (first public, rest hidden). Remove the setup key from .env after account creation. Existing player accounts cannot elevate themselves through signup.

## Tests

From the project root:

    npm test

The test suite runs isolated temporary HTTP servers and SQLite databases. It checks registration, login, wrong passwords, logout, hidden test exclusion, draft isolation, quiz/repeat XP, language-specific ranks, duplicate ranked rewards with a test-only judge, room join and winner selection, admin restrictions, no-judge failure mode and persistent SQLite records. No test modifies the included database.

## REST API (local)

- GET /api/health
- POST /api/auth/register, /api/auth/login, /api/auth/logout
- GET /api/auth/me, /api/bootstrap
- GET /api/leaderboard?language=python&period=week (also all, c, cpp)
- PUT /api/profile, /api/drafts
- POST /api/quiz, /api/run, /api/submissions
- POST /api/battles, /api/battles/join; GET /api/battles/current, /api/battles/:id
- POST /api/admin/questions (admin only)

## Scope and release limitations

The package is a local development application, not a production deployment. Email verification/password reset, Google OAuth, AI assistant, certificates, public matchmaking, React/Express/Prisma/Redis and Socket.IO are not included. Before exposing CodeArena publicly, complete a production security review, HTTPS setup, external service credentials, transactional/outbox hardening, load testing, and real Judge0/PostgreSQL validation. Never publish .env, the database or API keys to GitHub.
