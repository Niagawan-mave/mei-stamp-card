// Data access for regulars and their events. The services only use the RegularRepository interface below, so
// the storage behind it can change without touching the rules.
//
// This one keeps everything in memory: it is fast and simple, and everything is gone when the server restarts.

import { randomUUID } from "node:crypto";

/**
 * @typedef {object} Regular
 * @property {string} id
 * @property {string} name
 * @property {string} phone
 * @property {number} stamps
 * @property {string | null} lastStampDate "YYYY-MM-DD", Malaysia time
 * @property {string} createdAt ISO time
 * @property {string} updatedAt ISO time
 *
 * @typedef {object} CardEvent
 * @property {string} id
 * @property {string} regularId
 * @property {"stamp" | "free_drink"} type
 * @property {string} at ISO time
 *
 * @typedef {object} RegularRepository
 * @property {(id: string) => Promise<Regular | null>} findById
 * @property {(phone: string) => Promise<Regular | null>} findByPhone
 * @property {(fields: Omit<Regular, "id">) => Promise<Regular>} insert
 * @property {(id: string, changes: Partial<Regular>) => Promise<Regular>} update
 * @property {(event: Omit<CardEvent, "id">) => Promise<CardEvent>} addEvent
 * @property {(regularId: string) => Promise<CardEvent[]>} listEvents
 */

/**
 * Creates the in-memory repository.
 * @param {{ regulars?: Omit<Regular, "id">[] }} [seed] regulars to start with
 * @returns {RegularRepository}
 */
export function createMemoryRegularRepository(seed = {}) {
  const regulars = new Map();
  const events = [];

  for (const fields of seed.regulars ?? []) {
    const id = randomUUID();
    regulars.set(id, { ...fields, id });
  }

  const copy = (record) => (record ? { ...record } : null);

  return {
    async findById(id) {
      return copy(regulars.get(id));
    },
    async findByPhone(phone) {
      return copy([...regulars.values()].find((regular) => regular.phone === phone));
    },
    async insert(fields) {
      const regular = { ...fields, id: randomUUID() };
      regulars.set(regular.id, regular);
      return copy(regular);
    },
    async update(id, changes) {
      const current = regulars.get(id);
      if (!current) throw new Error(`Regular ${id} doesn't exist.`);
      const updated = { ...current, ...changes, id };
      regulars.set(id, updated);
      return copy(updated);
    },
    async addEvent(fields) {
      const event = { ...fields, id: randomUUID() };
      events.push(event);
      return { ...event };
    },
    async listEvents(regularId) {
      return events.filter((event) => event.regularId === regularId).map((event) => ({ ...event }));
    },
  };
}
