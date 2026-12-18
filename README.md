# Mei's Café stamp card

A practice repository for Niagawan trainees. All the names and phone numbers in it are made up.

## The story

Mei's Café has used NiagaPos Pro since Day 4. Mei wants her regulars to come back more often. She used to give them a paper stamp card: one stamp per visit, and after 10 stamps the next drink is free. But cards got lost, and some had stamps nobody gave.

This app is the first version of her digital stamp card, used at the counter on a laptop. Your lead tells you what Mei wants next.

## What it does today

- **Find or add a regular** by phone number. A new regular starts at 0 stamps.
- **Add a stamp** after the customer pays: one stamp per regular per day (Malaysia time).
- **The free drink**: the card shows "7 of 10", and "Free drink ready" at 10. Giving the free drink starts the card again from 0.

The data lives in the server's memory, so it starts again from the three sample regulars every time the server restarts.

## Quick start

You need Node.js 20 or later (`node -v`; `.nvmrc` says 20).

```
npm ci
npm start
```

Then open http://localhost:3000. Use `PORT=3001 npm start` for another port.

## Scripts

| Script           | What it does                                                |
| ---------------- | ----------------------------------------------------------- |
| `npm start`      | Starts the server.                                          |
| `npm run dev`    | Starts the server and restarts it when a file changes.      |
| `npm test`       | Runs every test (`node --test`).                            |
| `npm run lint`   | ESLint, then a Prettier check. CI runs this.                |
| `npm run format` | Formats every file with Prettier and fixes what ESLint can. |

## Folder structure

```
src/
  server.js                    starts the app: real clock, sample data, port
  app.js                       builds the Express app: API, static files, error handler
  clock.js                     "now" and the date in Malaysia
  errors.js                    AppError and the JSON error shape
  validation.js                checks every request body, query and path
  routes/regulars.js           HTTP routes for /api/regulars
  services/regular-service.js  the business rules for regulars
  services/card-rules.js       the stamp card rules, no I/O
  repositories/regular-repository.js   data access (in memory)
  data/seed.js                 the three sample regulars
public/
  index.html, styles.css       the counter screen
  js/api.js                    calls the API
  js/view.js                   draws the screen
  js/main.js                   wires user actions to the API and the view
test/
  unit/                        rules, clock and service, no HTTP
  api/                         the real app on a random port, over HTTP
  helpers/                     a fixed clock and test data
docs/architecture.md           how the layers fit together
```

## Architecture

Every request goes through three layers, each with one job:

```
browser ──HTTP/JSON──▶ routes ──▶ services ──▶ repository ──▶ memory
                        │           │
                 validation.js   card-rules.js, clock.js
```

- **Routes** read the request, validate it with `validation.js`, call one service function and send JSON. No rules.
- **Services** hold the business rules and decide what's allowed. They get the repository and the clock passed in, so tests can use their own.
- **The repository** is the only code that touches storage. Every stamp and free drink is also recorded as an event.

More in [docs/architecture.md](docs/architecture.md).

## API

Every response is JSON. A success returns `{ "regular": { ... } }`; a failure returns one error shape with an HTTP status code:

```json
{ "error": { "code": "already_stamped_today", "message": "Already stamped today", "details": [] } }
```

| Method | Path                           | Body              | Success                         | Errors                                                             |
| ------ | ------------------------------ | ----------------- | ------------------------------- | ------------------------------------------------------------------ |
| GET    | `/api/health`                  |                   | 200 `{ "status": "ok" }`        |                                                                    |
| GET    | `/api/regulars?phone=…`        |                   | 200 the regular                 | 400 `validation_failed`, 404 `regular_not_found`                   |
| POST   | `/api/regulars`                | `{ name, phone }` | 201 the new regular             | 400 `validation_failed` / `invalid_json`, 409 `phone_taken`        |
| GET    | `/api/regulars/:id`            |                   | 200 the regular                 | 400 `validation_failed`, 404 `regular_not_found`                   |
| POST   | `/api/regulars/:id/stamps`     |                   | 200 the regular, one stamp more | 404 `regular_not_found`, 409 `already_stamped_today` / `card_full` |
| POST   | `/api/regulars/:id/free-drink` |                   | 200 the regular, back at 0      | 404 `regular_not_found`, 409 `free_drink_not_ready`                |

A regular looks like this:

```json
{
  "id": "6f1c…",
  "name": "Aisyah",
  "phone": "011-2000 1001",
  "stamps": 7,
  "stampsForFreeDrink": 10,
  "slots": [true, true, true, true, true, true, true, false, false, false],
  "status": "7 of 10",
  "stampedToday": false,
  "canGiveFreeDrink": false
}
```

## Coding conventions

- **Names**: camelCase for variables and functions, PascalCase for classes, UPPER_SNAKE_CASE for constants, kebab-case file names. Error codes are snake_case. Whole words, no abbreviations.
- **One responsibility per module**: routes don't hold rules, services don't read requests or touch storage directly, the repository holds no rules.
- **Errors**: throw an `AppError` (`validationError`, `notFound`, `conflict` in `src/errors.js`). Never send an error response by hand; the error handler in `app.js` does it.
- **Time**: never call `new Date()` in rules. Use the clock passed to the service.
- **Comments**: one short comment above each function saying what it does.
- **Tests**: rules and services in `test/unit/`, HTTP behaviour in `test/api/`. Name a test by the behaviour it checks. A change to a rule comes with a test.

## How to contribute

1. Branch from `main`: `git switch -c feature/short-name` (or `fix/short-name`).
2. Make the change with its tests. Run `npm run lint` and `npm test` until both pass.
3. Commit in small steps with clear messages, push, and open a pull request.
4. CI (GitHub Actions) runs lint and tests on every push and pull request. Merge only when it's green.
