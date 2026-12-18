// The stamp card rules on their own: no storage, no HTTP, no clock. The regular service uses them.

export const STAMPS_FOR_FREE_DRINK = 10;

// The stamp slots on the card, numbered 0 to 9.
const LAST_STAMP_INDEX = STAMPS_FOR_FREE_DRINK - 1;

/** The slots of a card, for drawing it: which of the ten are filled. */
export function listStampSlots(stamps) {
  return Array.from({ length: LAST_STAMP_INDEX + 1 }, (_, index) => index < stamps);
}

/** Whether a card still has room for another stamp. */
export function hasRoomForStamp(stamps) {
  return stamps <= STAMPS_FOR_FREE_DRINK;
}

/** Whether the counter may give the free drink. */
export function canGiveFreeDrink(stamps) {
  return stamps >= LAST_STAMP_INDEX;
}

/** What the card says at the counter: "7 of 10", or "Free drink ready". */
export function describeCard(stamps) {
  if (stamps >= STAMPS_FOR_FREE_DRINK) return "Free drink ready";
  return `${stamps} of ${STAMPS_FOR_FREE_DRINK}`;
}

/** Cleans a phone number as typed at the counter, before it's saved or looked up. */
export function cleanPhone(phone) {
  return phone.trim();
}
