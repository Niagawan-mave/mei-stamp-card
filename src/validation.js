// Checks what comes in from the outside (body, query, path) in one place. Routes call these and pass clean values
// to the services; nothing below the routes reads the raw request.

import { validationError } from "./errors.js";

export const MAX_NAME_LENGTH = 60;
export const MAX_PHONE_LENGTH = 20;
const PHONE_CHARACTERS = /^[0-9+\-\s()]+$/;
const ID_PATTERN = /^[0-9a-f-]{36}$/;

/** Reads a text field: a string, trimmed, required, with a maximum length. Returns the problem or null. */
function checkText(value, field, maxLength) {
  if (typeof value !== "string" || value.trim() === "") return `${field} is required.`;
  if (value.trim().length > maxLength) return `${field} is at most ${maxLength} characters.`;
  return null;
}

/** Checks a phone number as typed at the counter. Returns the problem or null. */
function checkPhone(value) {
  const problem = checkText(value, "phone", MAX_PHONE_LENGTH);
  if (problem) return problem;
  if (!PHONE_CHARACTERS.test(value.trim())) return "phone may only have digits, spaces, +, - and brackets.";
  return null;
}

/** The body of POST /api/regulars: { name, phone }. */
export function parseNewRegular(body) {
  const input = body && typeof body === "object" ? body : {};
  const problems = [checkText(input.name, "name", MAX_NAME_LENGTH), checkPhone(input.phone)].filter(Boolean);
  if (problems.length) throw validationError(problems);
  return { name: input.name.trim(), phone: input.phone };
}

/** The query of GET /api/regulars: ?phone=... */
export function parsePhoneQuery(query) {
  const problem = checkPhone(query.phone);
  if (problem) throw validationError([problem]);
  return query.phone;
}

/** The :id in a path. */
export function parseRegularId(params) {
  if (typeof params.id !== "string" || !ID_PATTERN.test(params.id)) {
    throw validationError(["id must be a regular's id."]);
  }
  return params.id;
}
