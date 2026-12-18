import { test } from "node:test";
import assert from "node:assert/strict";
import { addRegular, addStamp, canGiveFreeDrink, describeCard, findRegular, getMalaysiaDate, giveFreeDrink } from "../src/card.js";

const MONDAY_MORNING = new Date("2027-01-04T02:00:00Z"); // 10am in Malaysia
const regular = (stamps, lastStampDate = null) => ({ name: "Aisyah", phone: "011-2000 1001", stamps, lastStampDate, lastFreeDrinkAt: null });

test("adds a new regular with 0 stamps and finds them by phone number", () => {
  const { regulars, regular: added } = addRegular([], " Daniel ", "012-3000 2002");
  assert.equal(added.name, "Daniel");
  assert.equal(added.stamps, 0);
  assert.equal(findRegular(regulars, "012-3000 2002").name, "Daniel");
  assert.equal(findRegular(regulars, "019-9999 9999"), null);
});

test("refuses a regular without a name or a phone number", () => {
  assert.throws(() => addRegular([], "", "012-3000 2002"));
  assert.throws(() => addRegular([], "Daniel", "  "));
});

test("refuses the same phone number twice", () => {
  const { regulars } = addRegular([], "Daniel", "012-3000 2002");
  assert.throws(() => addRegular(regulars, "Dan", "012-3000 2002"));
});

test("adds one stamp", () => {
  const stamped = addStamp(regular(3), MONDAY_MORNING);
  assert.equal(stamped.stamps, 4);
  assert.equal(stamped.lastStampDate, "2027-01-04");
});

test("allows only one stamp a day", () => {
  const stamped = addStamp(regular(3), MONDAY_MORNING);
  assert.throws(() => addStamp(stamped, new Date("2027-01-04T09:00:00Z")), /Already stamped today/);
});

test("counts the day in Malaysia time", () => {
  // 1am on Tuesday in Malaysia is still Monday in UTC.
  assert.equal(getMalaysiaDate(new Date("2027-01-04T17:00:00Z")), "2027-01-05");
  const stamped = addStamp(regular(3), MONDAY_MORNING);
  assert.equal(addStamp(stamped, new Date("2027-01-04T17:00:00Z")).stamps, 5);
});

test("shows the card as 7 of 10, and Free drink ready at 10", () => {
  assert.equal(describeCard(regular(7)), "7 of 10");
  assert.equal(describeCard(regular(10)), "Free drink ready");
});

test("gives the free drink at 10 stamps and starts the card again", () => {
  const given = giveFreeDrink(regular(10), MONDAY_MORNING);
  assert.equal(given.stamps, 0);
  assert.equal(given.lastFreeDrinkAt, MONDAY_MORNING.toISOString());
});

test("doesn't give a free drink to a new card", () => {
  assert.equal(canGiveFreeDrink(regular(5)), false);
  assert.throws(() => giveFreeDrink(regular(5), MONDAY_MORNING));
});
