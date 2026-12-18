// Keeps the regulars in this browser's storage.

const STORAGE_KEY = "mei-stamp-card-regulars";

// A few regulars so the counter isn't empty the first time. All made up.
const SAMPLE_REGULARS = [
  { name: "Aisyah", phone: "011-2000 1001", stamps: 7, lastStampDate: null, lastFreeDrinkAt: null },
  { name: "Daniel", phone: "012-3000 2002", stamps: 3, lastStampDate: null, lastFreeDrinkAt: null },
  { name: "Mei Ling", phone: "016-4000 3003", stamps: 9, lastStampDate: null, lastFreeDrinkAt: null },
];

// Reads the regulars, or the sample ones the first time.
export function loadRegulars() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return SAMPLE_REGULARS.map((regular) => ({ ...regular }));
  return JSON.parse(saved);
}

// Saves the regulars.
export function saveRegulars(regulars) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(regulars));
}
