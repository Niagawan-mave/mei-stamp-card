import { test } from "node:test";
import assert from "node:assert/strict";
import { AppError } from "../../src/errors.js";
import { createRegularService, EVENT_TYPES } from "../../src/services/regular-service.js";
import { createMemoryRegularRepository } from "../../src/repositories/regular-repository.js";
import { createFixedClock, createTestService, storedRegular } from "../helpers/fixtures.js";

/** Asserts that a promise fails with an AppError of this status and code. */
async function rejectsWith(promise, status, code) {
  await assert.rejects(promise, (error) => {
    assert.ok(error instanceof AppError);
    assert.equal(error.status, status);
    assert.equal(error.code, code);
    return true;
  });
}

/** A service whose repository already has one regular with this many stamps. */
async function serviceWithRegular(stamps, overrides) {
  const clock = createFixedClock();
  const repository = createMemoryRegularRepository({ regulars: [storedRegular(stamps, overrides)] });
  const service = createRegularService({ repository, clock });
  const regular = await service.findByPhone("011-2000 1001");
  return { clock, repository, service, regular };
}

test("adds a new regular with 0 stamps and finds them by phone number", async () => {
  const { service } = createTestService();
  const added = await service.addRegular({ name: "Daniel", phone: "012-3000 2002" });
  assert.equal(added.name, "Daniel");
  assert.equal(added.stamps, 0);
  assert.equal(added.status, "0 of 10");
  const found = await service.findByPhone("012-3000 2002");
  assert.equal(found.id, added.id);
});

test("trims spaces around a phone number", async () => {
  const { service } = createTestService();
  await service.addRegular({ name: "Daniel", phone: " 012-3000 2002 " });
  const found = await service.findByPhone("012-3000 2002");
  assert.equal(found.phone, "012-3000 2002");
});

test("says when nobody has the phone number", async () => {
  const { service } = createTestService();
  await rejectsWith(service.findByPhone("019-9999 9999"), 404, "regular_not_found");
});

test("refuses the same phone number twice", async () => {
  const { service } = createTestService();
  await service.addRegular({ name: "Daniel", phone: "012-3000 2002" });
  await rejectsWith(service.addRegular({ name: "Dan", phone: "012-3000 2002" }), 409, "phone_taken");
});

test("adds one stamp and records it", async () => {
  const { service, repository, regular } = await serviceWithRegular(3);
  const stamped = await service.addStamp(regular.id);
  assert.equal(stamped.stamps, 4);
  assert.equal(stamped.stampedToday, true);
  const events = await repository.listEvents(regular.id);
  assert.deepEqual(
    events.map((event) => event.type),
    [EVENT_TYPES.STAMP],
  );
});

test("allows only one stamp a day", async () => {
  const { service, clock, regular } = await serviceWithRegular(3);
  await service.addStamp(regular.id);
  clock.set(new Date("2027-01-04T09:00:00.000Z"));
  await rejectsWith(service.addStamp(regular.id), 409, "already_stamped_today");
});

test("a new day starts at midnight in Malaysia, not UTC", async () => {
  const { service, clock, regular } = await serviceWithRegular(3);
  await service.addStamp(regular.id);
  clock.set(new Date("2027-01-04T16:30:00.000Z")); // 12:30am on Tuesday in Malaysia
  const stamped = await service.addStamp(regular.id);
  assert.equal(stamped.stamps, 5);
});

test("gives the free drink at 10 stamps, starts again and records it", async () => {
  const { service, repository, regular } = await serviceWithRegular(10);
  assert.equal(regular.status, "Free drink ready");
  assert.equal(regular.canGiveFreeDrink, true);
  const given = await service.giveFreeDrink(regular.id);
  assert.equal(given.stamps, 0);
  const events = await repository.listEvents(regular.id);
  assert.deepEqual(
    events.map((event) => event.type),
    [EVENT_TYPES.FREE_DRINK],
  );
});

test("no free drink on a card that isn't full", async () => {
  const { service, regular } = await serviceWithRegular(4);
  await rejectsWith(service.giveFreeDrink(regular.id), 409, "free_drink_not_ready");
});

test("an unknown id is a 404", async () => {
  const { service } = createTestService();
  await rejectsWith(service.addStamp("00000000-0000-4000-8000-000000000000"), 404, "regular_not_found");
});
