// Shared test helpers: a clock you can move, and a fresh repository and service.

import { createClock } from "../../src/clock.js";
import { createMemoryRegularRepository } from "../../src/repositories/regular-repository.js";
import { createRegularService } from "../../src/services/regular-service.js";

/** Monday 4 January 2027, 10am in Malaysia. */
export const MONDAY_10AM = new Date("2027-01-04T02:00:00.000Z");

/** A clock that stays at one moment until the test moves it with set(). */
export function createFixedClock(start = MONDAY_10AM) {
  let current = start;
  const clock = createClock(() => current);
  return {
    ...clock,
    set(moment) {
      current = moment;
    },
  };
}

/** A service on an empty in-memory repository, with a fixed clock. */
export function createTestService() {
  const clock = createFixedClock();
  const repository = createMemoryRegularRepository();
  return { clock, repository, service: createRegularService({ repository, clock }) };
}

/** A regular as the repository stores it, with a number of stamps. */
export function storedRegular(stamps, overrides = {}) {
  return {
    name: "Aisyah",
    phone: "011-2000 1001",
    stamps,
    lastStampDate: null,
    createdAt: MONDAY_10AM.toISOString(),
    updatedAt: MONDAY_10AM.toISOString(),
    ...overrides,
  };
}
