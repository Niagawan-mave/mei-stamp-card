// Connects the counter page to the stamp card rules and the browser storage.
import { addRegular, addStamp, canGiveFreeDrink, describeCard, findRegular, giveFreeDrink, replaceRegular, STAMPS_FOR_FREE_DRINK } from "./card.js";
import { loadRegulars, saveRegulars } from "./store.js";

let regulars = loadRegulars();
let current = null;

const byId = (id) => document.getElementById(id);

// Shows a short message under the card, or clears it.
function showMessage(text, kind = "info") {
  const message = byId("message");
  message.textContent = text;
  message.className = `message ${kind}`;
  message.hidden = !text;
}

// Draws the card of the current regular, or the add form when the phone number is new.
function render() {
  byId("card").hidden = !current;
  if (!current) return;
  byId("cardName").textContent = current.name;
  byId("cardPhone").textContent = current.phone;
  byId("cardStatus").textContent = describeCard(current);
  byId("stamps").innerHTML = Array.from({ length: STAMPS_FOR_FREE_DRINK }, (_, index) => `<span class="stamp ${index < current.stamps ? "on" : ""}"></span>`).join("");
  byId("giveFreeDrink").disabled = !canGiveFreeDrink(current);
}

// Saves a changed regular and shows it.
function update(changed) {
  regulars = replaceRegular(regulars, changed);
  saveRegulars(regulars);
  current = changed;
  render();
}

byId("findForm").addEventListener("submit", (event) => {
  event.preventDefault();
  showMessage("");
  const phone = byId("phone").value;
  current = findRegular(regulars, phone);
  byId("addForm").hidden = Boolean(current);
  if (!current) {
    byId("newPhone").textContent = phone.trim();
    showMessage("No regular with this number yet. Add them below.");
  }
  render();
});

byId("addForm").addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    const result = addRegular(regulars, byId("name").value, byId("phone").value);
    regulars = result.regulars;
    saveRegulars(regulars);
    current = result.regular;
    byId("addForm").hidden = true;
    byId("name").value = "";
    showMessage(`${current.name} is now a regular.`, "ok");
    render();
  } catch (error) {
    showMessage(error.message, "error");
  }
});

byId("addStamp").addEventListener("click", () => {
  try {
    update(addStamp(current, new Date()));
    showMessage("Stamp added.", "ok");
  } catch (error) {
    showMessage(error.message, "error");
  }
});

byId("giveFreeDrink").addEventListener("click", () => {
  try {
    update(giveFreeDrink(current, new Date()));
    showMessage("Free drink given. The card starts again.", "ok");
  } catch (error) {
    showMessage(error.message, "error");
  }
});
