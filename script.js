const card = document.getElementById("card");
const things = [...document.querySelectorAll(".thing")];

let selected = null;  // the thing whose card is open
let pinned = false;   // true after a click or tap: the card stays when the mouse leaves

// The treasure chest has two drawings: closed, and open once every fish is found.
function drawingOf(item) {
  return item === "coffre" && foundAll() ? "coffre-ouvert" : item;
}

// Put each drawing in its place.
function showDrawings() {
  for (const thing of things) {
    const file = `drawings/${drawingOf(thing.dataset.item)}.svg`;
    const address = lessMotion.matches ? `${file}#still` : file;
    const drawing = thing.querySelector(".drawing");
    if (drawing.tagName === "OBJECT") drawing.data = address;
    else drawing.src = address;
  }
}

for (const thing of things) {
  // The cat is an <object>, so that animations.js can reach inside and move its eyes.
  const drawing = document.createElement(thing.dataset.item === "cat" ? "object" : "img");
  drawing.className = "drawing";
  if (drawing.tagName === "OBJECT") {
    drawing.type = "image/svg+xml";
    drawing.tabIndex = -1;
    drawing.setAttribute("aria-hidden", "true");
  } else {
    drawing.alt = "";
    drawing.draggable = false;
  }
  thing.append(drawing);
  thing.type = "button";
  thing.lang = "fr";
  thing.setAttribute("aria-label", NAMES[thing.dataset.item].french);
}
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
  if (selected === thing || document.body.classList.contains("feeding-mode")) return;
  close();
  selected = thing;
  thing.classList.add("selected");

  const name = NAMES[thing.dataset.item];
  addLine("french", name.french, "fr");
  addLine("arabic", name.arabic, "ar-TN", "rtl");
  if (!name.confirmed) addLine("to-check", "à vérifier");
  if (thing === chest && !foundAll()) addLine("hint", `Trouvez les ${allFish.length} poissons pour l’ouvrir.`);
  if (thing === cat && favourite) addLine("hint", "Il rêve d’un poisson.\nTrouvez-le dans la mer !");
  card.hidden = false;
  placeCard();
  discover(thing.dataset.item);
  catSees(thing.dataset.item);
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
  // Below the cat when it dreams, so that the dream stays visible.
  if (top < gap || (selected === cat && favourite)) top = box.bottom + gap;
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
    animateTapped(thing);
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
const chest = document.querySelector('[data-item="coffre"]');
const counter = document.getElementById("counter");
const party = document.getElementById("party");
// "?fete" at the end of the site address previews the end, without finding them.
const previewParty = new URLSearchParams(location.search).has("fete");
// Nothing is saved: refreshing the page starts again from zero.
let found = new Set(previewParty ? allFish : []);
try {
  localStorage.removeItem("mahdia-sea-fish");      // saved by earlier versions
  localStorage.removeItem("mahdia-sea-scores");
  localStorage.removeItem("mahdia-sea-scores-2");
} catch { /* some private windows refuse: that is fine */ }
history.scrollRestoration = "manual";              // and from the top, at the port

function foundAll() {
  return found.size === allFish.length;
}

function discover(item) {
  if (!allFish.includes(item) || found.has(item)) return;
  found.add(item);
  showCount();
  counter.classList.remove("plus");
  void counter.offsetWidth;  // lets the little "pop" play again
  counter.classList.add("plus");
  if (foundAll()) {
    chest.classList.add("opening");
    celebrate();
  }
}

function showCount() {
  document.getElementById("count").textContent = `${found.size} / ${allFish.length}`;
  const complete = foundAll();
  counter.classList.toggle("complete", complete);
  chest.classList.toggle("open", complete);
  if (!complete) chest.classList.remove("opening");
  showDrawings();
  showInvitation(found.size === 0);
}

function celebrate() {
  // Away from the open card, so both can be read.
  const box = card.getBoundingClientRect();
  party.classList.toggle("high", !card.hidden && box.top + box.height / 2 > window.innerHeight / 2);
  party.classList.toggle("on-left", !card.hidden && box.left + box.width / 2 > window.innerWidth / 2);
  party.hidden = false;
  dance();
}

document.getElementById("go-on").addEventListener("click", () => {
  party.hidden = true;
  stopDancing();
  afterParty();
});
document.getElementById("again").addEventListener("click", () => {
  party.hidden = true;
  stopDancing();
  afterParty();
  found = new Set();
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
// One button: "Plonger" at the port, "Remonter" deep down, nothing in between.
let diving = true;
function showSurfaceButton() {
  diving = window.scrollY < window.innerHeight * 0.35;
  surface.hidden = !diving && window.scrollY < window.innerHeight * 1.6;
  surface.classList.toggle("down", diving);
  surface.querySelector("span").textContent = diving ? "Plonger" : "Remonter";
}
surface.addEventListener("click", () => {
  if (!diving) return goToSurface();
  close();
  const dive = document.querySelector(".dive");
  window.scrollTo({ top: dive.getBoundingClientRect().top + window.scrollY, behavior: lessMotion.matches ? "auto" : "smooth" });
});
window.addEventListener("scroll", showSurfaceButton, { passive: true });

document.getElementById("total").textContent = allFish.length;
showCount();
showSurfaceButton();
if (previewParty) setTimeout(celebrate, 600);
