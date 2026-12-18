# Architecture

## Layers

```
            ┌──────────────────────────────────────────────┐
 browser ──▶│ routes/regulars.js   HTTP in, JSON out        │
            │      │ validation.js  checks the input        │
            │      ▼                                        │
            │ services/regular-service.js   the rules       │
            │      │ card-rules.js  pure card rules         │
            │      │ clock.js       now, date in Malaysia   │
            │      ▼                                        │
            │ repositories/regular-repository.js   storage  │
            └──────────────────────────────────────────────┘
```

A request only ever moves down: a route never touches the repository, and the repository never decides anything.

## One request, step by step

`POST /api/regulars/:id/stamps`

1. `routes/regulars.js` takes `:id` and checks it with `parseRegularId` from `validation.js`.
2. It calls `regularService.addStamp(id)`.
3. The service loads the regular from the repository and applies the rule: room left on the card (`card-rules.js`). Every paid order earns one stamp, however many orders the regular has that day.
4. It saves the new stamp count with `repository.update` and records an event with `repository.addEvent`.
5. It returns the regular as the API shows it (`toView`), and the route sends it as `{ "regular": … }`.
6. If any step throws an `AppError`, the error handler in `app.js` sends `{ "error": { code, message, details } }` with the error's status.

## Dependencies are passed in

`createApp({ repository, clock })` and `createRegularService({ repository, clock })` take their dependencies as arguments. `server.js` passes the real clock and the in-memory repository; the tests pass a fixed clock and an empty repository. Nothing reads a global.

## The repository interface

Any storage that offers these functions can replace the in-memory one, without changing the services:

| Function                | Returns                             |
| ----------------------- | ----------------------------------- |
| `findById(id)`          | the regular, or `null`              |
| `findByPhone(phone)`    | the regular, or `null`              |
| `insert(fields)`        | the new regular, with its `id`      |
| `update(id, changes)`   | the updated regular                 |
| `addEvent(event)`       | the event, with its `id`            |
| `listEvents(regularId)` | that regular's events, oldest first |

An event is `{ id, regularId, type, at }`, where `type` is `"stamp"` or `"free_drink"` and `at` is an ISO time.

## Time

"Now" always comes from the clock, never from `new Date()` in a rule. When something depends on the calendar day (for example "this month"), use `clock.malaysiaDate()`, so the day turns over at midnight in Kuala Lumpur, not at midnight UTC. Stored times (`createdAt`, `updatedAt`, an event's `at`) are ISO strings in UTC.

## Front end

Plain HTML, CSS and ES modules, no build step. `api.js` is the only file that calls `fetch`; `view.js` is the only one that changes the DOM; `main.js` connects user actions to both. While a request runs, its form or card is marked `aria-busy` and its buttons are disabled; messages appear in a `role="status"` region.
