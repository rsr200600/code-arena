# CodeArena

Practice programming, work through animated examples and play a ten-minute duel with another player. Run commands in the **repository root**. The nested `CodeArena/` directory is an older snapshot.

[Dashboard preview](docs/dashboard.png) · [Battle Zone preview](docs/battle-zone.png)

## Start the app

Use Node.js 22.13 or newer. In a fresh checkout, run

```sh
npm ci
npm start
```

Open [CodeArena](http://127.0.0.1:3000) and create a player account. The server serves the frontend, bundles CodeMirror on the first request and initializes SQLite at `database/codearena.sqlite`. Sessions, drafts, submissions, scores, quizzes and battles persist there. Keep the database and `.env` private.

For development use `npm run dev`. To configure a different port or database, copy `.env.example` to `.env` before starting. The [health endpoint](http://127.0.0.1:3000/api/health) shows the selected database and runnable languages. The field `judgeConfigured` refers to the optional remote Judge0 connection.

## Play on a private network

1. Run `npm run lan` on the host. Open the printed IPv4 address on **both** devices connected to the same trusted network. The launcher selects a private address. Set `HOST` to the desired private IPv4 address in `.env` if more than one adapter is available.
2. Sign in with different accounts. In Battle Zone, create a room. Share its link or eight-character code. The link fills in the code for the other player.
3. The second player selects Join room. Open the battle challenge on both devices. A complete submission passing all tests before the deadline wins. Runs and practice checks do not decide the winner. Forfeiting gives the other player the win. Rooms refresh every three seconds and active rooms resume after a reload.
4. Check the Duel wins tab on the leaderboard. Its seven-day window uses room start time.

If the second device cannot reach the host, check private-network firewall access and Wi-Fi client isolation. LAN mode uses HTTP. Use test passwords on a trusted network. Bind to loopback with `npm start` for solo use. This development server is not a public deployment.

## Solve a challenge

The 20 built-in exercises include two public examples each, private cases, a quiz, animated steps and a JavaScript reference solution available after acceptance. Examples illustrate a specific algorithm on the first sample. They do not trace arbitrary submitted code. Custom input is ungraded. Public example runs show output and diagnostics and stop at the first failure.

The editor supports six languages. Select a language per problem and save a separate draft for each. Use Ctrl+K to search. The local judge runs synchronous JavaScript and TypeScript in a fresh QuickJS WebAssembly context per test inside a worker. TypeScript is transpiled without type checking. Use `input` for all of stdin and `console.log` for stdout. For example, to sum two integers use

```js
const [a, b] = input.trim().split(/\s+/).map(Number)
console.log(a + b)
```

The local runtime exposes no host filesystem or network API. Its `require('fs').readFileSync(0, 'utf8')` compatibility shim returns only the provided input. Limits include 16 MiB of guest memory, 1.2 seconds per case, 8 seconds per submission and four concurrent local workers. The server permits 12 run or submit requests per user per minute. These limits are intended for small trusted groups.

For Python, C, C++ and Java, configure a separately secured Judge0 service in `.env`. Set `JUDGE0_URL`, any API key and header, and verify the four language IDs using that instance’s `/languages` endpoint. Enforce isolation, disabled network access, resource quotas and process limits on the judge. Restart the app and run an example in each language to verify connectivity. A configured URL alone does not verify service health. JavaScript and TypeScript always run locally.

## Progress and storage

- Each new accepted problem and language pair earns 20, 50 or 100 ranked XP depending on difficulty. Rankings use accepted pairs, then ranked XP, time and handle. Repeated submissions cannot farm XP.
- Correct practice earns 20 XP once per question. Daily missions use UTC. Previously cleared quizzes can count toward a new day’s missions without awarding repeat XP. Levels advance every 250 total XP.
- Earlier generated placeholder problems stay out of the catalog. Existing results remain stored.
- To use PostgreSQL, set `DATABASE_URL`. A development container is available with `docker compose -f database/docker-compose.yml up -d`. Switching databases does not migrate records. PostgreSQL was not verified in the local test run.
- The schema and seeds are applied on startup or with `npm run db:seed`. For admin signup, configure `ADMIN_EMAIL` and `ADMIN_SETUP_KEY` before registering that email, provide the key on signup, then remove the setup key and restart.

## Verification

`npm test` runs API and persistence checks, real local judge tests for all reference solutions, timeout and diagnostic checks, and a simulated Judge0 adapter test.

`npm run test:browser` runs two Playwright browser contexts against a temporary in-memory database. It uses installed Microsoft Edge by default. Set `BROWSER_CHANNEL=chrome` for Chrome or `BROWSER_CHANNEL=chromium` for installed Playwright Chromium. Set `TEST_HOST` to the host’s private IPv4 address to exercise that network interface. Phone emulation checks mobile layout and interaction on the same machine. Use two physical devices to verify Wi-Fi and firewall behavior.
