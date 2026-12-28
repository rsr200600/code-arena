# CodeArena

Practice programming, work through animated examples and play ten-minute coding duels or head-to-head quizzes. Run commands in the **repository root**. The nested `CodeArena/` directory is an older snapshot.

[Dashboard preview](docs/dashboard.png) · [Battle Zone preview](docs/battle-zone.png) · [Fighter selection](docs/fighters.png) · [Mobile duel](docs/duel.png) · [Quiz fight](docs/quiz.png) · [Phone reveal](docs/phone-reveal.png)

## Start the app

Use Node.js 22.13 or newer. In a fresh checkout, run

```sh
npm ci
npm start
```

Open [CodeArena](http://127.0.0.1:3000) and create a player account. The server serves the frontend, bundles CodeMirror on the first request and initializes SQLite at `database/codearena.sqlite`. Sessions, drafts, submissions, scores, quizzes and battles persist there. Keep the database and `.env` private.

For development use `npm run dev`. To configure a different port or database, copy `.env.example` to `.env` before starting. The [health endpoint](http://127.0.0.1:3000/api/health) shows the selected database and runnable languages. `judgeConfigured` reports configuration. `runnable` checks the Judge0 language catalog and lists the languages available to the editor.

Open [How to play](http://127.0.0.1:3000/guide.html) from sign-in or the sidebar for a playable Two Sum example, scoring rules, pattern notes and a language availability check. Hosting instructions are separate in [Administrator setup](http://127.0.0.1:3000/admin.html). On the dashboard, use **Next problem** to preview the built-in examples. The previews are ungraded.

## Play on a private network

1. Run `npm run lan` on the host. Open the printed IPv4 address on **both** devices connected to the same trusted network. The launcher selects a private address. Set `HOST` to the desired private IPv4 address in `.env` if more than one adapter is available.
2. Sign in with different accounts. In Battle Zone, create a room. Share its link or eight-character code. The link fills in the code for the other player.
3. The second player selects Join room. Open the battle challenge on both devices. A complete submission passing all tests before the deadline wins. Runs and practice checks do not decide the winner. Forfeiting gives the other player the win. Rooms refresh every three seconds and active rooms resume after a reload.
4. Check the Duel wins tab on the leaderboard. Its seven-day window uses room start time.

For automatic pairing, both players choose **Quick match** in Battle Zone. The server pairs waiting players in arrival order and reveals a random easy challenge once both are in. After 12 seconds without an opponent a labeled Circuit Bot joins. In coding mode it simulates a completion after 90–509 seconds. A stale coding search expires after 60 seconds. Leave the queue to cancel early. A private room never enters the queue.

Choose **My Profile** or the fighter name in Battle Zone to preview and equip one of 20 fighters. Your choice follows your account across devices and leaderboards. The original eight keep their full-body artwork. CSS components animate all twenty fighters in quiz mode. Fighters have identical scoring rules.

If the second device cannot reach the host, check private-network firewall access and Wi-Fi client isolation. LAN mode uses HTTP. Use test passwords on a trusted network. Bind to loopback with `npm start` for solo use. This development server is not a public deployment.

## Quiz fight

Choose **Battle Zone → Quiz fight**. Create a quiz room and share the code, or use Quick match. The quiz bot chooses independently with a randomized delay and a 66% chance of getting each answer right. Each match draws 15 questions without replacement. Edit the 100 originals in `database/quiz-bank.mjs`, putting the correct answer first. The server shuffles questions and options when a match starts.

The server accepts a single choice per player during a 15-second round. Answers reveal for 2.6 seconds once both players lock or time expires. Correct answers earn 15 points. Wrong or missed answers cost 15. Winners earn 30 XP and ties have no win bonus. The leaderboard totals completed quiz points, including games against bots. Bots have no rank.

Run **one** app server. It serializes match transitions and persists rounds in the database. Clients poll every 550 ms and show a countdown based on server time. Refreshing resumes an active match. Leaving a match running will incur timeout penalties. Use separate accounts and test both tabs of Battle Zone on a private LAN before deployment.

## Solve a challenge

The 60 built-in exercises include two public examples each, at least ten hidden cases, a quiz, animated steps and a JavaScript reference solution available after acceptance. Examples illustrate a specific algorithm on the first sample. They do not trace arbitrary submitted code. Custom input is ungraded. Public example runs show output and diagnostics and stop at the first failure.

The editor supports six languages. Select a language per problem and save a separate draft for each. Use Ctrl+K to search. Editor settings control font size, wrapping and indentation. Ctrl/⌘+Enter runs public examples or custom input. The local judge runs synchronous JavaScript and TypeScript in a fresh QuickJS WebAssembly context per test inside a worker. TypeScript is transpiled without type checking. Use `input` for all of stdin and `console.log` for stdout. For example, to sum two integers use

```js
const [a, b] = input.trim().split(/\s+/).map(Number)
console.log(a + b)
```

The local runtime exposes no host filesystem or network API. Its `require('fs').readFileSync(0, 'utf8')` compatibility shim returns only the provided input. Limits include 16 MiB of guest memory, 1.2 seconds per case, 8 seconds per submission and four concurrent local workers. The server permits 12 run or submit requests per user per minute. These limits are intended for small trusted groups.

### Python, C, C++ and Java

Use a private Judge0 instance. The included Compose stack runs Judge0 CE 1.13.1, PostgreSQL and Redis. Its workers need privileged containers and Linux cgroups v1 with memory and CPU accounting. Use a dedicated isolated Linux VM without sensitive files, host mounts or access to other services. Keep the judge off the public internet. The web server alone should be accessible to LAN players.

1. Run `npm run judge:setup` in the project root on the app machine. This writes `judge/judge0.conf` and updates only the Judge0 connection settings in `.env`. Both files contain secrets and are ignored by Git. Save the pair together. Re-running reuses the credentials. Skip this step if you already have a judge and set `JUDGE0_URL` and its authentication in `.env` yourself.
2. Put `judge/compose.yaml` and `judge/judge0.conf` together in a private directory inside the Linux VM. The container user needs read access to the configuration. Use a directory accessible only to the VM administrator. Run `docker compose up -d` there. The first pull is several GB. The database and Redis have no published ports. Avoid sharing raw container logs because the upstream entrypoint prints its environment.
3. The default port is 2358 on the VM loopback interface. Forward it to loopback on the app machine, e.g. `ssh -N -L 2358:127.0.0.1:2358 user@judge-vm`. To use a different local tunnel port set `JUDGE_LOCAL_PORT` when running setup. Keep `JUDGE_BIND` at its default except for an isolated guest interface behind host-only forwarding.
4. After startup run `npm run judge:check` on the app machine. This runs four real programs through the app using a temporary database. It checks stdin, stdout, ranked scores, compilation errors and wrong answers. Start or restart the app and reload the page. If using a different Judge0 version, match the IDs in `.env.example` to the instance’s `/languages` catalog.
5. To stop the stack use `docker compose stop` in the VM. JavaScript and TypeScript remain local. The app caches the language catalog for up to 30 seconds. A working catalog alone does not guarantee a healthy worker. Use the execution check to confirm.

Judge0 receives source and test inputs. Use a service you control and protect its database and logs. The supplied configuration disables network access for submissions, callbacks, additional files and custom command arguments. This is a development setup for trusted groups.

## Progress and storage

- Each new accepted problem and language pair earns 20, 50 or 100 ranked XP depending on difficulty. Rankings use accepted pairs, then ranked XP, time and handle. Repeated submissions cannot farm XP.
- Correct practice earns 20 XP once per question. Daily missions use UTC. Previously cleared quizzes can count toward a new day’s missions without awarding repeat XP. Levels advance every 250 total XP. The per-player daily selection includes onboarding tasks on day one. Completing tasks grants XP automatically on refresh. Opening a problem starts a persisted 3–8 minute window. First acceptance earns 15, 10 or 5 extra XP depending on the third of that window. Hints unlock after a minute. Bonus XP is excluded from solution rankings.
- Eight demonstration scores live in `demo_scores`, separately from account records and real rankings. Set `DEMO_PLAYERS=false` and restart to hide them. Sign-in history starts after this upgrade. Session summaries group events between consecutive sign-ins, across devices.
- Earlier generated placeholder problems stay out of the catalog. Existing results remain stored.
- To use PostgreSQL, set `DATABASE_URL`. A development container is available with `docker compose -f database/docker-compose.yml up -d`. Switching databases does not migrate records. PostgreSQL was not verified in the local test run.
- The schema and seeds are applied on startup or with `npm run db:seed`. For admin signup, configure `ADMIN_EMAIL` and `ADMIN_SETUP_KEY` before registering that email, use the registration link on `/admin.html` and provide the key, then remove the setup key and restart.

## Verification

`npm test` runs API and persistence checks, real local judge tests for all reference solutions, timeout and diagnostic checks, and a simulated Judge0 adapter test.

`npm run test:browser` runs two Playwright browser contexts against a temporary in-memory database. It uses installed Microsoft Edge by default. Set `BROWSER_CHANNEL=chrome` for Chrome or `BROWSER_CHANNEL=chromium` for installed Playwright Chromium. Set `TEST_HOST` to the host’s private IPv4 address to exercise that network interface. Phone emulation checks mobile layout and interaction on the same machine. Use two physical devices to verify Wi-Fi and firewall behavior.

`npm run test:browser:judge` extends the browser suite with live Python, C, C++ and Java runs in the editor. Run it after `npm run judge:check`.
