// The business rules for regulars: finding and adding them, stamps and the free drink. Talks to storage only
// through the repository, and to time only through the clock.

import { conflict, notFound } from "../errors.js";
import {
  STAMPS_FOR_FREE_DRINK,
  canGiveFreeDrink,
  cleanPhone,
  describeCard,
  hasRoomForStamp,
  listStampSlots,
} from "./card-rules.js";

export const EVENT_TYPES = Object.freeze({ STAMP: "stamp", FREE_DRINK: "free_drink" });

/**
 * @param {{ repository: import("../repositories/regular-repository.js").RegularRepository,
 *           clock: ReturnType<typeof import("../clock.js").createClock> }} dependencies
 */
export function createRegularService({ repository, clock }) {
  /** What the API returns for a regular: the stored fields plus what the counter needs to show. */
  function toView(regular) {
    return {
      id: regular.id,
      name: regular.name,
      phone: regular.phone,
      stamps: regular.stamps,
      stampsForFreeDrink: STAMPS_FOR_FREE_DRINK,
      slots: listStampSlots(regular.stamps),
      status: describeCard(regular.stamps),
      stampedToday: regular.lastStampDate === clock.malaysiaDate(),
      canGiveFreeDrink: canGiveFreeDrink(regular.stamps),
    };
  }

  /** Loads a regular or fails with 404. */
  async function requireRegular(id) {
    const regular = await repository.findById(id);
    if (!regular) throw notFound("regular_not_found", "No regular with this id.");
    return regular;
  }

  return {
    /** Finds the regular with this phone number. */
    async findByPhone(phone) {
      const regular = await repository.findByPhone(cleanPhone(phone));
      if (!regular) throw notFound("regular_not_found", "No regular with this phone number yet.");
      return toView(regular);
    },

    /** Gets one regular by id. */
    async getById(id) {
      return toView(await requireRegular(id));
    },

    /** Adds a new regular with 0 stamps. */
    async addRegular({ name, phone }) {
      const cleanNumber = cleanPhone(phone);
      if (await repository.findByPhone(cleanNumber)) {
        throw conflict("phone_taken", "This phone number already belongs to a regular.");
      }
      const now = clock.now().toISOString();
      const regular = await repository.insert({
        name,
        phone: cleanNumber,
        stamps: 0,
        lastStampDate: null,
        createdAt: now,
        updatedAt: now,
      });
      return toView(regular);
    },

    /** Adds one stamp after the customer pays: one a day, Malaysia time. */
    async addStamp(id) {
      const regular = await requireRegular(id);
      const today = clock.malaysiaDate();
      if (regular.lastStampDate === today) throw conflict("already_stamped_today", "Already stamped today");
      if (!hasRoomForStamp(regular.stamps)) {
        throw conflict("card_full", "This card is full. Give the free drink first.");
      }
      const now = clock.now().toISOString();
      const updated = await repository.update(id, {
        stamps: regular.stamps + 1,
        lastStampDate: today,
        updatedAt: now,
      });
      await repository.addEvent({ regularId: id, type: EVENT_TYPES.STAMP, at: now });
      return toView(updated);
    },

    /** Gives the free drink: the card starts again from 0. */
    async giveFreeDrink(id) {
      const regular = await requireRegular(id);
      if (!canGiveFreeDrink(regular.stamps)) {
        throw conflict(
          "free_drink_not_ready",
          `Not yet: ${regular.stamps} of ${STAMPS_FOR_FREE_DRINK} stamps.`,
        );
      }
      const now = clock.now().toISOString();
      const updated = await repository.update(id, { stamps: 0, updatedAt: now });
      await repository.addEvent({ regularId: id, type: EVENT_TYPES.FREE_DRINK, at: now });
      return toView(updated);
    },
  };
}
