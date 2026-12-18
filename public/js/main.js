// Wires the counter screen: each user action calls the API, then redraws the screen.

import { ApiError, addRegular, addStamp, findRegular, giveFreeDrink } from "./api.js";
import { hideAddForm, hideCard, setBusy, showAddForm, showCard, showNotice } from "./view.js";

const byId = (id) => document.getElementById(id);

const state = { regular: null };

/** Runs one action with the busy state on, and shows its error if it fails. */
async function run(element, action) {
  setBusy(element, true);
  try {
    await action();
  } catch (error) {
    showNotice(error instanceof ApiError ? error.message : "Something went wrong.", "error");
  } finally {
    setBusy(element, false);
    if (state.regular) showCard(state.regular);
  }
}

/** Finds the regular for the typed phone number, or offers to add them. */
function onFind(event) {
  event.preventDefault();
  const phone = byId("find-phone").value.trim();
  showNotice("");
  if (!phone) {
    showNotice("Type the regular's phone number.", "error");
    return;
  }
  run(byId("find-form"), async () => {
    try {
      state.regular = await findRegular(phone);
      hideAddForm();
      showCard(state.regular);
    } catch (error) {
      if (!(error instanceof ApiError) || error.code !== "regular_not_found") throw error;
      state.regular = null;
      hideCard();
      showAddForm(phone);
      showNotice("No regular with this number yet. Add them below.");
    }
  });
}

/** Adds the new regular from the form. */
function onAdd(event) {
  event.preventDefault();
  const name = byId("add-name").value.trim();
  const phone = byId("add-phone").textContent;
  run(byId("add-form"), async () => {
    state.regular = await addRegular(name, phone);
    hideAddForm();
    showCard(state.regular);
    showNotice(`${state.regular.name} is now a regular.`, "ok");
  });
}

/** Adds today's stamp. */
function onStamp() {
  run(byId("card"), async () => {
    state.regular = await addStamp(state.regular.id);
    showNotice("Stamp added.", "ok");
  });
}

/** Gives the free drink. */
function onFreeDrink() {
  run(byId("card"), async () => {
    state.regular = await giveFreeDrink(state.regular.id);
    showNotice("Free drink given. The card starts again.", "ok");
  });
}

byId("find-form").addEventListener("submit", onFind);
byId("add-form").addEventListener("submit", onAdd);
byId("add-stamp").addEventListener("click", onStamp);
byId("give-free-drink").addEventListener("click", onFreeDrink);
