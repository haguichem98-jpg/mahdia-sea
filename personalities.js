/*
  THE CHARACTER OF EACH FISH, and the cat's favourite.
  The faces are in the drawings and the habits are in habits.css.
  Here: the hearts and bubbles, the shy sardines, and the cat's dream.

  To see the cat dream at once, add ?reve to the end of the site address.
*/

/* ---------- Hearts, sleepy bubbles and sparkles ---------- */

const HEART = 0, BUBBLE = 1, SPARKLE = 2;

// Where the shapes start, in % of the drawing. "wait" is in seconds.
const PUFFS = {
  mulet:         [{ shape: HEART, x: 96, y: 34 }],
  pageot:        [{ shape: HEART, x: 78, y: 6 }, { shape: HEART, x: 62, y: -4, wait: 1.6 }],
  merlan:        [{ shape: BUBBLE, x: 95, y: 26, className: "sleepy" }],
  denti:         [{ shape: SPARKLE, x: 92, y: 48, className: "shine" }],
  "mulet-jaune": [{ shape: SPARKLE, x: 79, y: 40, className: "shine" }],
};

function addPuff(place, { shape, x, y, wait = 0, className = "" }) {
  const puff = document.createElement("i");
  puff.className = `puff ${className}`;
  puff.style.cssText = `--shape: ${shape}; --x: ${x}%; --y: ${y}%; --wait: ${wait}s`;
  place.append(puff);
}
for (const [item, puffs] of Object.entries(PUFFS)) {
  puffs.forEach((puff) => addPuff(document.querySelector(`[data-item="${item}"]`), puff));
}

/* ---------- The shy sardines ---------- */

const sardines = document.querySelector('[data-item="sardine"]');

// With a mouse: when the pointer comes near.
let measuring = false;
window.addEventListener("pointermove", (event) => {
  if (event.pointerType !== "mouse" || measuring || window.scrollY > window.innerHeight * 2.5) return;
  measuring = true;
  requestAnimationFrame(() => {
    measuring = false;
    const box = sardines.getBoundingClientRect();
    const x = Math.max(box.left - event.clientX, event.clientX - box.right, 0);
    const y = Math.max(box.top - event.clientY, event.clientY - box.bottom, 0);
    sardines.classList.toggle("near", Math.hypot(x, y) < 110);
  });
}, { passive: true });

// On a phone: when they reach the middle of the screen, for a moment.
if (window.matchMedia("(hover: none)").matches) {
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    sardines.classList.add("near");
    setTimeout(() => sardines.classList.remove("near"), 2600);
  }, { rootMargin: "-38% 0px" }).observe(sardines);
}

/* ---------- The cat's favourite ---------- */

const purr = document.getElementById("purr");
const previewDream = new URLSearchParams(location.search).has("reve");
let favourite = null;      // the fish the cat dreams of
let lastFavourite = null;
let hidePurr;

function startDream() {
  const choices = allFish.filter((item) => item !== lastFavourite);
  favourite = lastFavourite = choices[Math.floor(Math.random() * choices.length)];
  const dream = document.createElement("span");
  dream.className = "dream";
  const fish = document.createElement("img");
  fish.src = `drawings/${favourite}.svg#still`;
  fish.alt = "";
  fish.draggable = false;
  dream.append(fish);
  cat.append(dream);
  cat.setAttribute("aria-label", `${NAMES.cat.french}, qui rêve d’un poisson : ${NAMES[favourite].french}`);
}

// Called by script.js when the card of a fish opens.
function catSees(item) {
  if (item !== favourite) return;
  favourite = null;
  cat.querySelector(".dream").remove();
  cat.setAttribute("aria-label", NAMES.cat.french);
  setTimeout(startDream, 45000);
  // The 24th fish has its own party: the cat waits for its turn.
  if (party.hidden) showHappyCat();
  else waitingCat = true;
}

let waitingCat = false;
function afterParty() {
  if (waitingCat) showHappyCat();
  waitingCat = false;
}

function showHappyCat() {
  // Away from the open card, so both can be read.
  const box = card.getBoundingClientRect();
  purr.classList.toggle("high", !card.hidden && box.top + box.height / 2 > window.innerHeight / 2);
  purr.classList.toggle("on-left", !card.hidden && box.left + box.width / 2 > window.innerWidth / 2);
  purr.hidden = false;
  playPurr();
  clearTimeout(hidePurr);
  hidePurr = setTimeout(() => { purr.hidden = true; }, 5500);
}

[{ shape: HEART, x: 12, y: -4 }, { shape: HEART, x: 78, y: -10, wait: -0.8 }]
  .forEach((puff) => addPuff(purr.querySelector(".cat-face"), puff));
setTimeout(startDream, previewDream ? 400 : 7000);
