# ⚔️ CodeArena — The Coding Battle

**Learn. Code. Compete. Conquer.**

CodeArena is a full-stack, gamified coding platform designed to help students, beginners, and programming enthusiasts improve their coding skills through interactive challenges, competitive programming, quizzes, leaderboards, and private coding battles.

The platform combines programming education with a dark neon gaming interface, making coding practice more engaging, competitive, and rewarding.

## 📌 Project Overview

CodeArena provides a centralized environment where users can:

- Practice Python, C, and C++ programming.
- Explore more than 3,000 coding and practice challenges.
- Participate in private 1 vs 1 coding battles.
- Earn experience points, badges, and achievements.
- Track personal coding progress.
- Compete on language-specific leaderboards.
- Complete daily missions and improve their rankings.
- Write and submit programs for automated evaluation when Judge0 is configured.

## ✨ Key Features

| Feature | Description |
|---|---|
| Authentication | Secure account registration, login, and logout |
| Gaming Dashboard | Responsive dark neon gaming interface |
| Challenge Bank | 3,012 programming and practice challenges |
| Code Editor | Write, edit, and save programming solutions |
| Programming Languages | Python, C, and C++ support |
| Code Evaluation | Automated code evaluation through Judge0 |
| Leaderboards | Global and language-specific competitive rankings |
| 1 vs 1 Battles | Private coding competitions using unique room codes |
| XP System | Earn experience points by solving challenges |
| Daily Missions | Complete daily programming objectives |
| Badges and Leagues | Unlock achievements and higher competitive levels |
| Draft Management | Automatically persist saved coding drafts |
| Admin Panel | Create and manage programming challenges |
| Persistent Database | Store user accounts, submissions, rankings, and progress |

## 🛠️ Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Responsive design, animations, and gaming theme |
| JavaScript | User interactions and frontend application logic |
| Fetch API | Communication with backend REST APIs |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime environment |
| Native HTTP Server | Handle client requests and REST APIs |
| REST API | Frontend and backend communication |
| Scrypt | Secure password hashing |
| Judge0 API | Isolated programming code execution |

### Database

| Technology | Purpose |
|---|---|
| SQLite | Default local relational database |
| PostgreSQL | Optional alternative database |
| SQL | Database operations and schema management |
| Docker | Optional PostgreSQL development environment |

### Development Tools

- Visual Studio Code
- Git and GitHub
- npm
- Web browser developer tools

## 🏗️ System Architecture

```text
                    USER
                      │
                      ▼
           FRONTEND APPLICATION
          HTML • CSS • JavaScript
                      │
                      ▼
                  REST API
                      │
                      ▼
              NODE.JS BACKEND
           ┌──────────┼──────────┐
           ▼          ▼          ▼
     Authentication  Database   Judge0
       & Sessions    SQLite     Code Judge
                    PostgreSQL
           │          │          │
           └──────────┼──────────┘
                      ▼
        RESULTS, XP AND LEADERBOARDS
```

### Application Workflow

1. A user creates an account or logs into CodeArena.
2. The backend authenticates the user and creates a session.
3. The user selects a programming language and challenge.
4. The user writes code or attempts a practice quiz.
5. Code submissions are evaluated by Judge0 when configured.
6. The backend records the result in the database.
7. Experience points, progress, and rankings are updated.
8. The dashboard displays the user's latest performance.

## 📂 Project Structure

```text
CodeArena/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   ├── app.js
│   └── assets/
│
├── backend/
│   ├── server.mjs
│   ├── db.mjs
│   ├── judge.mjs
│   ├── seed.mjs
│   └── tests/
│
├── database/
│   ├── schema.sql
│   ├── seed-data.mjs
│   ├── codearena.sqlite
│   └── docker-compose.yml
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 🚀 Installation and Setup

### Prerequisites

Make sure the following software is installed:

- Node.js 22.13 or newer — Node.js 24 LTS recommended
- npm
- Git
- Visual Studio Code or another code editor

Verify the installation:

```bash
node -v
npm -v
git --version
```

### Step 1: Clone the Repository

```bash
git clone https://github.com/rsr200600/code-arena.git
```

### Step 2: Open the Project

```bash
cd code-arena
```

### Step 3: Start the Application

```bash
npm start
```

No additional npm packages or separate database installation are required when using the default SQLite configuration.

### Step 4: Access the Application

Open your browser and visit:

```text
http://localhost:3000
```

Create an account using a unique username or handle to start your coding journey.

**Important:** Do not open `frontend/index.html` directly. The frontend requires the running backend API.

### Development Mode

Start the application with automatic reload:

```bash
npm run dev
```

Stop the server using `Ctrl + C`.

## 🎮 Coding Challenge System

CodeArena contains **3,012 challenges**, including 12 original starter coding challenges and 3,000 generated multiple-choice practice challenges.

| Language | Practice Challenges |
|---|---:|
| Python | 1,000 |
| C | 1,000 |
| C++ | 1,000 |
| Additional starter coding challenges | 12 |
| **Total** | **3,012** |

The platform supports Easy, Medium, and Hard difficulty levels.

## 🏆 XP and Ranking System

Users earn experience points by completing quizzes and successfully solving programming challenges.

| Activity | Reward |
|---|---:|
| Correct practice quiz | 20 practice XP |
| Easy coding challenge | 20 ranked XP |
| Medium coding challenge | 50 ranked XP |
| Hard coding challenge | 100 ranked XP |

Ranked XP is awarded only for the first accepted submission of a unique challenge and programming language combination.

Practice XP does not increase competitive ranked solves.

### League System

| League | Required XP |
|---|---:|
| Bronze | 0 |
| Silver | 500 |
| Gold | 1,500 |
| Platinum | 3,000 |
| Diamond | 5,000 |
| Code Legend | 10,000 |

Users level up after every 250 XP.

### Leaderboards

The platform provides:

- Global leaderboard
- Python leaderboard
- C leaderboard
- C++ leaderboard
- Seven-day competitive rankings
- All-time competitive rankings

Rankings are based on accepted solves, ranked XP, accepted submission timestamps, and user handles.

## ⚔️ Private 1 vs 1 Coding Battles

CodeArena allows two authenticated users to compete against each other in a private coding room.

### Battle Workflow

1. Player 1 creates a private battle room.
2. The system generates a unique room code.
3. Player 2 joins using the room code.
4. Both players receive the same coding challenge.
5. A ten-minute battle timer starts.
6. Both players write and submit their solutions.
7. The first player to receive a fully accepted verdict before the deadline wins.

Battles use authenticated HTTP polling for status updates.

Judge0 must be configured for a battle to produce a verified winner.

## 💾 Database Management

SQLite is the default database and requires no additional installation on supported Node.js versions.

The database automatically initializes and seeds its starter data when required.

### Database Tables

| Table | Description |
|---|---|
| users | Registered user accounts |
| sessions | Authentication sessions |
| languages | Supported programming languages |
| questions | Coding and practice challenges |
| test_cases | Public and hidden test cases |
| submissions | Code submission history and verdicts |
| solves | Successfully completed coding challenges |
| quiz_attempts | Practice quiz attempts |
| drafts | Saved programming solutions |
| battles | Private coding battle information |

### Optional PostgreSQL Setup

Start a local PostgreSQL container using Docker:

```bash
docker compose -f database/docker-compose.yml up -d
```

Install the optional PostgreSQL driver:

```bash
npm install
```

Copy `.env.example` to `.env` and configure your database connection:

```env
DATABASE_URL=postgresql://codearena:local_development_only@localhost:5432/codearena
```

Initialize the database:

```bash
npm run db:seed
```

Start the application:

```bash
npm start
```

Verify the database connection:

```text
http://localhost:3000/api/health
```

PostgreSQL integration is provided but has not been validated against a live PostgreSQL instance.

## ⚙️ Environment Configuration

Create a `.env` file using `.env.example` as a template.

| Variable | Purpose |
|---|---|
| PORT | Application server port |
| DATABASE_URL | Optional PostgreSQL connection |
| JUDGE0_URL | External code evaluation service |
| ADMIN_EMAIL | Authorized administrator email |
| ADMIN_SETUP_KEY | Private administrator registration key |

Never upload real credentials, API keys, or your `.env` file to GitHub.

## 🧑‍💻 Code Execution with Judge0

CodeArena uses a separately hosted Judge0 instance to evaluate programming submissions.

Supported verdicts include:

- Accepted
- Wrong Answer
- Compilation Error
- Runtime Error
- Time Limit Exceeded

Configure the Judge0 endpoint and any required API credentials in `.env`. Verify that the language IDs match the selected Judge0 instance.

The application sends submitted source code and test cases to the judge and records the returned execution result.

Without Judge0, users can still access challenges, attempt quizzes, write code, view examples, and save drafts.

User-submitted code is never executed directly on the CodeArena application server.

## 🔐 Authentication and Security

The application includes:

- Salted password hashing using Scrypt
- Revocable server-side authentication sessions
- Protected user routes
- Administrator access restrictions
- Hidden test-case protection
- User-specific draft isolation
- Duplicate ranked reward prevention
- Server-side battle deadlines
- Separate code execution infrastructure

A production deployment requires additional security review, HTTPS, service credentials, and infrastructure hardening.

## 🔌 REST API Reference

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Server and database health |
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Authenticate a user |
| POST | /api/auth/logout | End user session |
| GET | /api/auth/me | Retrieve current user |
| GET | /api/bootstrap | Load dashboard data |
| GET | /api/leaderboard | Retrieve rankings |
| PUT | /api/profile | Update user profile |
| PUT | /api/drafts | Save coding drafts |
| POST | /api/quiz | Submit a quiz attempt |
| POST | /api/submissions | Submit programming code |
| POST | /api/battles | Create a battle room |
| POST | /api/battles/join | Join a battle room |
| GET | /api/battles/current | Retrieve current battle |
| GET | /api/battles/:id | Retrieve battle details |
| POST | /api/admin/questions | Create a challenge as administrator |

## 🧪 Testing

Run the automated integration tests:

```bash
npm test
```

The test suite covers:

- User registration and authentication
- Invalid password handling
- Session management
- Quiz scoring
- Duplicate XP prevention
- Language-specific rankings
- Database persistence
- Draft isolation
- Private battle creation and joining
- Winner selection using a test-only judge
- Administrator restrictions
- Hidden test-case protection
- No-judge failure handling

Tests use temporary databases and do not modify the main application database.

## 🔮 Future Enhancements

Potential future development includes:

- AI-powered coding assistant
- Personalized programming recommendations
- Real-time WebSocket-based multiplayer
- Public matchmaking
- Multiplayer coding tournaments
- Google OAuth authentication
- Email verification and password recovery
- Additional programming languages
- Advanced performance analytics
- Coding certificates
- Production cloud deployment

These enhancements are proposed features and are not included in the current version.

## ⚠️ Current Project Status

CodeArena is a local full-stack development application.

- SQLite is the tested default database.
- PostgreSQL live integration remains unverified.
- Real Judge0 execution requires external configuration and testing.
- The application is not currently deployed.
- A production security review and load testing are required before public release.

## 🤝 Contributing

Contributions, bug reports, and suggestions are welcome.

```bash
git checkout -b feature/new-feature
git add .
git commit -m "Add new feature"
git push origin feature/new-feature
```

Create a pull request describing your changes.

## 👨‍💻 Developer

**Rohit Singh Rawat**

BCA — Artificial Intelligence & Data Science

Graphic Era Hill University

Frontend Development | UI/UX Design | Data Analytics

**GitHub:** [rsr200600](https://github.com/rsr200600)

---

**CodeArena — Every line of code is a step closer to victory.**

⭐ If you find this project useful, consider giving the repository a star.