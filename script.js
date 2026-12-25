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
  if (!name.confirmed) addLine("to-check", "à vérifier");
  card.hidden = false;
  placeCard();
  discover(thing.dataset.item);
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
    playSoundOf(thing.dataset.item);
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

/* ---------- Discovery counter ---------- */

const allFish = Object.keys(NAMES).filter((item) => NAMES[item].fish);
const counter = document.getElementById("counter");
const party = document.getElementById("party");
const MEMORY = "mahdia-sea-fish";
let found = new Set(remembered());

// What this device remembers. Some private windows refuse to remember: that is fine.
function remembered() {
  try {
    return JSON.parse(localStorage.getItem(MEMORY) || "[]").filter((item) => allFish.includes(item));
  } catch {
    return [];
  }
}
function remember() {
  try {
    localStorage.setItem(MEMORY, JSON.stringify([...found]));
  } catch { /* the counter still works until the page is closed */ }
}

function discover(item) {
  if (!allFish.includes(item) || found.has(item)) return;
  found.add(item);
  remember();
  showCount();
  counter.classList.remove("plus");
  void counter.offsetWidth;  // lets the little "pop" play again
  counter.classList.add("plus");
  if (found.size === allFish.length) celebrate();
}

function showCount() {
  document.getElementById("count").textContent = `${found.size} / ${allFish.length}`;
  const complete = found.size === allFish.length;
  counter.classList.toggle("complete", complete);
  counter.disabled = !complete;  // at the end it opens the message again
  showInvitation(found.size === 0);
}

function celebrate() {
  // Away from the open card, so both can be read.
  const box = card.getBoundingClientRect();
  party.classList.toggle("high", !card.hidden && box.top + box.height / 2 > window.innerHeight / 2);
  party.classList.toggle("on-left", !card.hidden && box.left + box.width / 2 > window.innerWidth / 2);
  party.hidden = false;
  if (lessMotion.matches) return;
  for (let i = 0; i < 22; i++) {
    const bubble = document.createElement("div");
    const size = 14 + Math.random() * 42;
    bubble.className = "party-bubble";
    bubble.style.cssText = `left: ${Math.random() * 94}vw; width: ${size}px; height: ${size}px;
      animation-duration: ${4 + Math.random() * 3}s; animation-delay: ${Math.random() * 2}s`;
    bubble.addEventListener("animationend", () => bubble.remove());
    document.body.append(bubble);
  }
}

counter.addEventListener("click", celebrate);
document.getElementById("go-on").addEventListener("click", () => {
  party.hidden = true;
});
document.getElementById("again").addEventListener("click", () => {
  party.hidden = true;
  found = new Set();
  remember();
  showCount();
  goToSurface();
});

/* ---------- "Touche-moi !" on the first fish ---------- */

function showInvitation(visible) {
  const first = document.querySelector(".dive .thing");
  first.classList.toggle("invite", visible);
  first.querySelector(".invite-bubble")?.remove();
  if (!visible) return;
  const bubble = document.createElement("span");
  bubble.className = "invite-bubble";
  bubble.textContent = "Touche-moi !";
  first.append(bubble);
}

/* ---------- Back to the surface ---------- */

const surface = document.getElementById("surface");

function goToSurface() {
  close();
  document.querySelector("h1").focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: lessMotion.matches ? "auto" : "smooth" });
}
function showSurfaceButton() {
  surface.hidden = window.scrollY < window.innerHeight * 1.6;
}
surface.addEventListener("click", goToSurface);
window.addEventListener("scroll", showSurfaceButton, { passive: true });

document.getElementById("total").textContent = allFish.length;
showCount();
showSurfaceButton();
