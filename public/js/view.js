// Draws the counter screen. Only DOM work here: no fetching, no rules.

const byId = (id) => document.getElementById(id);

/** Shows a short message under the card; kind is "info", "ok" or "error". An empty text hides it. */
export function showNotice(text, kind = "info") {
  const notice = byId("notice");
  notice.textContent = text;
  notice.className = `notice ${kind}`;
  notice.hidden = !text;
}

/** Marks a form or section busy while a request runs, and disables its buttons. */
export function setBusy(element, isBusy) {
  element.setAttribute("aria-busy", String(isBusy));
  for (const button of element.querySelectorAll("button")) button.disabled = isBusy;
}

/** Shows the "new regular" form for a phone number nobody has yet. */
export function showAddForm(phone) {
  byId("card").hidden = true;
  byId("add-phone").textContent = phone;
  byId("add-form").hidden = false;
  byId("add-name").value = "";
  byId("add-name").focus();
}

/** Hides the "new regular" form. */
export function hideAddForm() {
  byId("add-form").hidden = true;
}

/** Draws a regular's card: name, phone, the ten slots, the status and which buttons work. */
export function showCard(regular) {
  byId("card").hidden = false;
  byId("card-name").textContent = regular.name;
  byId("card-phone").textContent = regular.phone;
  byId("card-status").textContent = regular.status;

  const slots = byId("card-slots");
  slots.replaceChildren(
    ...regular.slots.map((isFilled, index) => {
      const slot = document.createElement("li");
      slot.className = isFilled ? "slot filled" : "slot";
      slot.setAttribute("aria-label", `Stamp ${index + 1}: ${isFilled ? "stamped" : "empty"}`);
      return slot;
    }),
  );

  byId("give-free-drink").disabled = !regular.canGiveFreeDrink;
}

/** Hides the card. */
export function hideCard() {
  byId("card").hidden = true;
}
