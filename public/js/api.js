// Talks to the server's JSON API. Every function returns the regular, or throws an ApiError with the server's
// message, so the page shows one kind of error.

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

/** Sends one request and unwraps { regular } or { error }. */
async function request(method, path, body) {
  let response;
  try {
    response = await fetch(path, {
      method,
      headers: body ? { "content-type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "network_error", "Can't reach the server. Is it running?");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = data.error ?? {};
    throw new ApiError(response.status, error.code ?? "unknown", error.message ?? "Something went wrong.");
  }
  return data.regular;
}

/** Finds a regular by phone number. */
export function findRegular(phone) {
  return request("GET", `/api/regulars?phone=${encodeURIComponent(phone)}`);
}

/** Adds a new regular. */
export function addRegular(name, phone) {
  return request("POST", "/api/regulars", { name, phone });
}

/** Adds today's stamp. */
export function addStamp(id) {
  return request("POST", `/api/regulars/${encodeURIComponent(id)}/stamps`);
}

/** Gives the free drink. */
export function giveFreeDrink(id) {
  return request("POST", `/api/regulars/${encodeURIComponent(id)}/free-drink`);
}
