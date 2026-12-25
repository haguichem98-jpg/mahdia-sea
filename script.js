const card = document.getElementById("card");
const things = [...document.querySelectorAll(".thing")];
const lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let selected = null;  // the thing whose card is open
let pinned = false;   // true after a click or tap: the card stays when the mouse leaves

// Put each drawing in its place.
function showDrawings() {
  for (const thing of things) {
    const file = `drawings/${thing.dataset.item}.svg`;
    thing.querySelector("img").src = lessMotion.matches ? `${file}#still` : file;
  }
}

for (const thing of things) {
  const image = document.createElement("img");
  image.alt = "";
  image.draggable = false;
  thing.append(image);
  thing.type = "button";
  thing.lang = "fr";
  thing.setAttribute("aria-label", NAMES[thing.dataset.item].french);
}
showDrawings();
lessMotion.addEventListener("change", showDrawings);

function addLine(className, text, lang, dir) {
  const line = document.createElement("p");
  line.className = className;
  line.textContent = text;
  if (lang) line.lang = lang;
  if (dir) line.dir = dir;
  card.append(line);
}

function open(thing) {
  if (selected === thing) return;
  close();
  selected = thing;
  thing.classList.add("selected");

  const name = NAMES[thing.dataset.item];
  addLine("french", name.french, "fr");
  addLine("arabic", name.arabic, "ar-TN", "rtl");
  if (!name.confirmed) addLine("to-check", "to check");
  card.hidden = false;
  placeCard();
}

function close() {
  if (selected) selected.classList.remove("selected");
  selected = null;
  pinned = false;
  card.hidden = true;
  card.replaceChildren();
}

// Above the thing if there is room, otherwise below; always inside the screen.
function placeCard() {
  const gap = 10;
  const box = selected.getBoundingClientRect();
  const screenWidth = document.documentElement.clientWidth;
  const screenHeight = window.innerHeight;
  const { offsetWidth: width, offsetHeight: height } = card;

  // Use the middle of the part that is on the screen (the port is very wide).
  const middle = (Math.max(box.left, 0) + Math.min(box.right, screenWidth)) / 2;
  const left = Math.min(Math.max(middle - width / 2, gap), screenWidth - width - gap);

  let top = box.top - height - gap;
  if (top < gap) top = box.bottom + gap;
  top = Math.min(Math.max(top, gap), screenHeight - height - gap);

  card.style.left = `${left + window.scrollX}px`;
  card.style.top = `${top + window.scrollY}px`;
}

for (const thing of things) {
  thing.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") open(thing);
  });
  thing.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse" && selected === thing && !pinned) close();
  });
  thing.addEventListener("click", () => {
    if (selected === thing && pinned) {
      close();
    } else {
      open(thing);
      pinned = true;
    }
  });
  // Moving with the Tab key opens the card too.
  thing.addEventListener("focus", () => {
    if (thing.matches(":focus-visible")) {
      const box = thing.getBoundingClientRect();
      if (box.top < 0 || box.bottom > window.innerHeight) thing.scrollIntoView({ block: "center" });
      open(thing);
      pinned = true;
    }
  });
  thing.addEventListener("blur", () => {
    if (selected === thing) close();
  });
}

document.addEventListener("pointerdown", (event) => {
  if (!event.target.closest(".thing")) close();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") close();
});
window.addEventListener("resize", close);
