// HTTP routes for regulars: read the request, validate it, call one service function, send JSON.
// No business rules here.

import { Router } from "express";
import { parseNewRegular, parsePhoneQuery, parseRegularId } from "../validation.js";

/** Wraps an async handler so a rejected promise always reaches the error handler. */
const handle = (fn) => (request, response, next) => fn(request, response).catch(next);

/** @param {ReturnType<typeof import("../services/regular-service.js").createRegularService>} service */
export function createRegularsRouter(service) {
  const router = Router();

  router.get(
    "/",
    handle(async (request, response) => {
      const phone = parsePhoneQuery(request.query);
      response.json({ regular: await service.findByPhone(phone) });
    }),
  );

  router.post(
    "/",
    handle(async (request, response) => {
      const fields = parseNewRegular(request.body);
      response.status(201).json({ regular: await service.addRegular(fields) });
    }),
  );

  router.get(
    "/:id",
    handle(async (request, response) => {
      response.json({ regular: await service.getById(parseRegularId(request.params)) });
    }),
  );

  router.post(
    "/:id/stamps",
    handle(async (request, response) => {
      response.json({ regular: await service.addStamp(parseRegularId(request.params)) });
    }),
  );

  router.post(
    "/:id/free-drink",
    handle(async (request, response) => {
      response.json({ regular: await service.giveFreeDrink(parseRegularId(request.params)) });
    }),
  );

  return router;
}
