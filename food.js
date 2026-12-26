/*
  THE BAG OF FOOD. Click the bag, then click the water next to some fish:
  crumbs fall there and the nearest fish swim over to eat them.
  Click the bag again, or press Escape, to put it away.
*/

const foodButton = document.getElementById("food");
const foodInHand = document.getElementById("food-hand");
const foodHint = document.getElementById("food-hint");
let lastMeal = 0;

const isFeeding = () => document.body.classList.contains("feeding-mode");

function setFeeding(on) {
  if (on) close();
  document.body.classList.toggle("feeding-mode", on);
  foodButton.setAttribute("aria-pressed", String(on));
  foodButton.querySelector("span").textContent = on ? "Ranger" : "Nourrir";
  foodInHand.hidden = true;
  showFoodHint();
}
// At the port there is nobody to feed yet.
function showFoodHint() {
  foodHint.hidden = !isFeeding() || window.scrollY > window.innerHeight * 0.6;
}
window.addEventListener("scroll", showFoodHint, { passive: true });
const stopFeeding = () => setFeeding(false);

foodButton.addEventListener("click", () => setFeeding(!isFeeding()));

// With a mouse, the crumbs follow the pointer.
window.addEventListener("pointermove", (event) => {
  if (!isFeeding() || event.pointerType !== "mouse") return;
  foodInHand.hidden = false;
  foodInHand.style.translate = `${event.clientX}px ${event.clientY}px`;
}, { passive: true });

// While the bag is out, a click feeds instead of opening a card.
document.addEventListener("click", (event) => {
  if (!isFeeding() || !event.target.closest("main")) return;
  event.preventDefault();
  event.stopPropagation();
  let { clientX: x, clientY: y } = event;
  if (!event.detail) {  // from the keyboard: feed next to the focused thing
    const box = event.target.getBoundingClientRect();
    x = box.left + box.width / 2;
    y = box.top + box.height / 2;
  }
  feed(x + window.scrollX, y + window.scrollY);
}, true);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") stopFeeding();
});

// x and y are positions in the page, so that scrolling does not move the food.
function feed(x, y) {
  const now = performance.now();
  if (now - lastMeal < 250) return;
  lastMeal = now;
  // Crumbs next to the edge must not make the page wider.
  x = Math.min(Math.max(x, 32), document.documentElement.clientWidth - 32);

  const crumbs = [-22, 0, 22].map((side, i) => {
    const crumb = document.createElement("i");
    crumb.className = "crumb";
    crumb.style.left = `${x + side - 7}px`;
    crumb.style.top = `${y + (i % 2) * 14 - 6}px`;
    document.body.append(crumb);
    if (!lessMotion.matches) crumb.animate([{ translate: "0 -18px", opacity: 0 }, { translate: "0 14px", opacity: 1 }], { duration: 900, fill: "forwards" });
    return crumb;
  });

  const reach = Math.max(360, window.innerWidth * 0.55);
  const hungry = [...document.querySelectorAll(".dive .thing, .floor .sole")]
    .filter((thing) => NAMES[thing.dataset.item].fish && !thing.classList.contains("eating") && !thing.classList.contains("darting"))
    .map((thing) => {
      const box = thing.getBoundingClientRect();
      const dx = x - (box.left + window.scrollX + box.width / 2);
      const dy = y - (box.top + window.scrollY + box.height / 2);
      return { thing, box, dx, dy, far: Math.hypot(dx, dy) };
    })
    .filter(({ far }) => far < reach)
    .sort((a, b) => a.far - b.far)
    .slice(0, 3);

  hungry.forEach(swimTo);
  setTimeout(() => crumbs.forEach((crumb) => crumb.remove()), hungry.length ? 1900 : 2600);
}

function swimTo({ thing, box, dx, dy }, place) {
  if (lessMotion.matches) return playSoundOf(thing.dataset.item);
  const drawing = thing.querySelector(".drawing");
  const turned = new DOMMatrix(getComputedStyle(thing).transform).a < 0;
  const wantsLeft = dx < 0;
  thing.classList.add("eating");
  if (turned !== wantsLeft) drawing.style.scale = "-1 1";
  // The mouth goes to the food; the others stop a little above and below.
  const toX = dx + (wantsLeft ? 1 : -1) * box.width * 0.42;
  const toY = dy + [0, -34, 34][place];
  const swim = thing.animate([
    { translate: "0 0" },
    { translate: `${toX}px ${toY}px`, offset: 0.38 },
    { translate: `${toX}px ${toY}px`, offset: 0.62 },
    { translate: "0 0" },
  ], { duration: 3600 + place * 200, easing: "ease-in-out" });
  setTimeout(() => playSoundOf(thing.dataset.item), 1400 + place * 150);
  swim.onfinish = swim.oncancel = () => {
    drawing.style.scale = "";
    thing.classList.remove("eating");
  };
}
