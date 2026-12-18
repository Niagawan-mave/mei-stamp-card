// API tests: start the real app on a random port, with a fixed clock and an empty repository, and call it over
// HTTP the way the counter page does.

import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../../src/app.js";
import { createMemoryRegularRepository } from "../../src/repositories/regular-repository.js";
import { createFixedClock } from "../helpers/fixtures.js";

let server;
let baseUrl;
const clock = createFixedClock();

before(async () => {
  const app = createApp({ repository: createMemoryRegularRepository(), clock });
  server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((resolve) => server.close(resolve)));

/** Calls the API and returns { status, body }. */
async function call(method, path, body) {
  const response = await fetch(baseUrl + path, {
    method,
    headers: body === undefined ? {} : { "content-type": "application/json" },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

/** Asserts the one error shape. */
function assertError(result, status, code) {
  assert.equal(result.status, status);
  assert.equal(result.body.error.code, code);
  assert.equal(typeof result.body.error.message, "string");
  assert.ok(Array.isArray(result.body.error.details));
}

test("GET /api/health answers ok", async () => {
  const result = await call("GET", "/api/health");
  assert.deepEqual(result, { status: 200, body: { status: "ok" } });
});

test("adds a regular, finds them, stamps once a day and refuses a second stamp", async () => {
  const added = await call("POST", "/api/regulars", { name: "Siti", phone: "017-5000 4004" });
  assert.equal(added.status, 201);
  const { id } = added.body.regular;

  const found = await call("GET", `/api/regulars?phone=${encodeURIComponent("017-5000 4004")}`);
  assert.equal(found.status, 200);
  assert.equal(found.body.regular.id, id);

  const stamped = await call("POST", `/api/regulars/${id}/stamps`);
  assert.equal(stamped.status, 200);
  assert.equal(stamped.body.regular.status, "1 of 10");

  const again = await call("POST", `/api/regulars/${id}/stamps`);
  assertError(again, 409, "already_stamped_today");
  assert.equal(again.body.error.message, "Already stamped today");
});

test("GET /api/regulars/:id returns the regular", async () => {
  const added = await call("POST", "/api/regulars", { name: "Raju", phone: "018-6000 5005" });
  const result = await call("GET", `/api/regulars/${added.body.regular.id}`);
  assert.equal(result.status, 200);
  assert.equal(result.body.regular.name, "Raju");
});

test("refuses the free drink on a new card", async () => {
  const added = await call("POST", "/api/regulars", { name: "Wei", phone: "019-7000 6006" });
  const result = await call("POST", `/api/regulars/${added.body.regular.id}/free-drink`);
  assertError(result, 409, "free_drink_not_ready");
});

test("validates the body and the query", async () => {
  const noName = await call("POST", "/api/regulars", { phone: "012-0000 0000" });
  assertError(noName, 400, "validation_failed");
  assert.deepEqual(noName.body.error.details, ["name is required."]);

  const badPhone = await call("POST", "/api/regulars", { name: "Ali", phone: "call me" });
  assertError(badPhone, 400, "validation_failed");

  const noPhone = await call("GET", "/api/regulars");
  assertError(noPhone, 400, "validation_failed");
});

test("refuses a body that isn't JSON", async () => {
  const result = await call("POST", "/api/regulars", "{not json");
  assertError(result, 400, "invalid_json");
});

test("answers 404 for an unknown phone, id or route", async () => {
  assertError(await call("GET", "/api/regulars?phone=019-9999%209999"), 404, "regular_not_found");
  assertError(
    await call("POST", "/api/regulars/00000000-0000-4000-8000-000000000000/stamps"),
    404,
    "regular_not_found",
  );
  assertError(await call("POST", "/api/regulars/not-an-id/stamps"), 400, "validation_failed");
  assertError(await call("GET", "/api/nothing-here"), 404, "route_not_found");
});
