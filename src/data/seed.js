// A few regulars so the counter isn't empty when the server starts. All names and numbers are made up.

const SEEDED_AT = "2027-01-01T00:00:00.000Z";

export const SEED_REGULARS = [
  { name: "Aisyah", phone: "011-2000 1001", stamps: 7 },
  { name: "Daniel", phone: "012-3000 2002", stamps: 3 },
  { name: "Mei Ling", phone: "016-4000 3003", stamps: 9 },
].map((regular) => ({ ...regular, lastStampDate: null, createdAt: SEEDED_AT, updatedAt: SEEDED_AT }));
