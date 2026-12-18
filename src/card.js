// The stamp card rules. No browser code here, so the tests can run them in Node.

export const STAMPS_FOR_FREE_DRINK = 10;

// Stamps are counted from 0, so the card's last stamp is number 9.
const LAST_STAMP = STAMPS_FOR_FREE_DRINK - 1;

// Returns the date in Malaysia (UTC+8) as "YYYY-MM-DD", for the one-stamp-a-day rule.
export function getMalaysiaDate(now) {
  const malaysiaTime = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  return malaysiaTime.toISOString().slice(0, 10);
}

// Cleans up a phone number as the staff typed it: no spaces at either end.
export function cleanPhone(phone) {
  return String(phone || "").trim();
}

// Finds the regular with this phone number, or null.
export function findRegular(regulars, phone) {
  const wanted = cleanPhone(phone);
  return regulars.find((regular) => regular.phone === wanted) || null;
}

// Adds a new regular with 0 stamps. Returns the updated list and the new regular.
export function addRegular(regulars, name, phone) {
  const cleanName = String(name || "").trim();
  if (!cleanName) throw new Error("Type the regular's name.");
  const cleanNumber = cleanPhone(phone);
  if (!cleanNumber) throw new Error("Type the regular's phone number.");
  if (findRegular(regulars, cleanNumber)) throw new Error("This phone number already belongs to a regular.");
  const regular = { name: cleanName, phone: cleanNumber, stamps: 0, lastStampDate: null, lastFreeDrinkAt: null };
  return { regulars: [...regulars, regular], regular };
}

// Adds one stamp, at most one a day (Malaysia time). Returns the updated regular.
export function addStamp(regular, now) {
  const today = getMalaysiaDate(now);
  if (regular.lastStampDate === today) throw new Error("Already stamped today");
  if (regular.stamps > STAMPS_FOR_FREE_DRINK) throw new Error("This card is full. Give the free drink first.");
  return { ...regular, stamps: regular.stamps + 1, lastStampDate: today };
}

// Tells whether the counter can give this regular their free drink.
export function canGiveFreeDrink(regular) {
  return regular.stamps >= LAST_STAMP;
}

// Gives the free drink: saves when, and the card starts again from 0.
export function giveFreeDrink(regular, now) {
  if (!canGiveFreeDrink(regular)) throw new Error(`Not yet: ${regular.stamps} of ${STAMPS_FOR_FREE_DRINK} stamps.`);
  return { ...regular, stamps: 0, lastFreeDrinkAt: now.toISOString() };
}

// Describes the card for the counter, for example "7 of 10" or "Free drink ready".
export function describeCard(regular) {
  if (regular.stamps >= STAMPS_FOR_FREE_DRINK) return "Free drink ready";
  return `${regular.stamps} of ${STAMPS_FOR_FREE_DRINK}`;
}

// Puts a changed regular back in the list, matched by phone number.
export function replaceRegular(regulars, changed) {
  return regulars.map((regular) => (regular.phone === changed.phone ? changed : regular));
}
