// Starts the server: the real clock, the in-memory repository with the sample regulars, and the port.

import { createApp } from "./app.js";
import { createClock } from "./clock.js";
import { SEED_REGULARS } from "./data/seed.js";
import { createMemoryRegularRepository } from "./repositories/regular-repository.js";

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "127.0.0.1";

const app = createApp({
  repository: createMemoryRegularRepository({ regulars: SEED_REGULARS }),
  clock: createClock(),
});

app.listen(PORT, HOST, () => {
  console.log(`Mei's stamp card: http://localhost:${PORT}`);
});
