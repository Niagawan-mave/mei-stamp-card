# Mei's Café stamp card

A practice repository for Niagawan trainees. All the names and phone numbers in it are made up.

## The story

Mei's Café has used NiagaPos Pro since Day 4. Mei wants her regulars to come back more often. She used to give them a paper stamp card: one stamp per visit, and after 10 stamps the next drink is free. But cards got lost, and some had stamps nobody gave.

This app is the first version of her digital stamp card, used at the counter on a laptop. Your lead tells you what Mei wants next.

## What it does today

- **Find or add a regular** by phone number. A new regular starts at 0 stamps.
- **Add a stamp** after the customer pays: one stamp per regular per day (Malaysia time).
- **The free drink**: the card shows "7 of 10", and "Free drink ready" at 10. Giving the free drink starts the card again from 0.

## Run it

You need Node.js 20 or later (`node -v`). There is nothing to install.

```
npm start
```

Then open http://localhost:3000.

## Run the tests

```
npm test
```

## Files

- `index.html`, `styles.css`: the counter page.
- `src/card.js`: the stamp card rules. No browser code, so the tests can run them.
- `src/store.js`: where the regulars are kept.
- `src/app.js`: connects the page to the rules.
- `test/card.test.js`: the tests.
- `serve.js`: serves this folder at http://localhost:3000.
