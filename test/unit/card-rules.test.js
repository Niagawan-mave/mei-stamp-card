import { test } from "node:test";
import assert from "node:assert/strict";
import {
  STAMPS_FOR_FREE_DRINK,
  canGiveFreeDrink,
  describeCard,
  hasRoomForStamp,
  listStampSlots,
} from "../../src/services/card-rules.js";

test("a card takes 10 stamps for a free drink", () => {
  assert.equal(STAMPS_FOR_FREE_DRINK, 10);
});

test("describes the card as 7 of 10, and Free drink ready at 10", () => {
  assert.equal(describeCard(0), "0 of 10");
  assert.equal(describeCard(7), "7 of 10");
  assert.equal(describeCard(10), "Free drink ready");
});

test("draws ten slots, the first ones filled", () => {
  const slots = listStampSlots(3);
  assert.equal(slots.length, 10);
  assert.deepEqual(slots.slice(0, 4), [true, true, true, false]);
});

test("a new or half-full card has room for a stamp", () => {
  assert.equal(hasRoomForStamp(0), true);
  assert.equal(hasRoomForStamp(5), true);
});

test("no free drink on a half-full card", () => {
  assert.equal(canGiveFreeDrink(0), false);
  assert.equal(canGiveFreeDrink(5), false);
  assert.equal(canGiveFreeDrink(10), true);
});
