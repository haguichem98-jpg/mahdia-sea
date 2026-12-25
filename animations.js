/*
  THE LITTLE ANIMATIONS. Nothing moves when the visitor asked for less motion.
  Only the drawing moves: the button and the name card stay where they are.
*/

const lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- A tapped fish darts away, then swims back ---------- */

const darting = new WeakSet();

// Most fish simply dart away. These ones first do something of their own.
// "far" is the distance, always "to the right": the button itself is turned over when the fish swims left.
const REACTIONS = {
  // Turns its back, then leaves without hurrying.
  merou: () => ({ time: 4600, steps: [
    { transform: "none" },
    { transform: "scaleX(-1)", offset: 0.07 },
    { transform: "scaleX(-1) rotate(2deg)", offset: 0.3, easing: "ease-in-out" },
    { transform: "translate(-45%, 0) scaleX(-1)", offset: 0.6 },
    { transform: "translate(-45%, 0)", offset: 0.66, easing: "ease-in-out" },
    { transform: "none" },
  ] }),
  // Comes closer to look, and only then runs away.
  serran: (far) => ({ time: 3600, steps: [
    { transform: "none", easing: "ease-out" },
    { transform: "scale(1.4) rotate(-6deg)", offset: 0.14 },
    { transform: "scale(1.4) rotate(5deg)", offset: 0.3, easing: "ease-in" },
    ...away(far, 0.5),
  ] }),
  // A loop on the way.
  seriole: (far) => ({ time: 3400, steps: [
    { transform: "none", easing: "ease-in-out" },
    { transform: `translate(${far / 2}px, -40px) rotate(-180deg)`, offset: 0.2, easing: "linear" },
    { transform: `translate(${far}px, -14px) rotate(-360deg)`, offset: 0.4, easing: "linear" },
    { transform: `translate(${far}px, -14px) rotate(-360deg) scaleX(-1)`, offset: 0.47, easing: "ease-in-out" },
    { transform: "rotate(-360deg) scaleX(-1)", offset: 0.93 },
    { transform: "rotate(-360deg)" },
  ] }),
  // Blushes first.
  pagre: (far) => ({ time: 3600, steps: [
    { transform: "none", filter: "none" },
    { transform: "translate(-3%, 3px) rotate(4deg)", filter: "saturate(2.6) brightness(.88)", offset: 0.24, easing: "ease-in" },
    ...away(far, 0.45, "saturate(2.2) brightness(.9)"),
  ] }),
  // Two leaps instead of a straight line.
  "mulet-sauteur": (far) => ({ time: 3200, steps: [
    { transform: "none", easing: "ease-out" },
    { transform: `translate(${far * 0.25}px, -52px) rotate(-14deg)`, offset: 0.12, easing: "ease-in" },
    { transform: `translate(${far * 0.5}px, 4px) rotate(12deg)`, offset: 0.24, easing: "ease-out" },
    { transform: `translate(${far * 0.75}px, -46px) rotate(-12deg)`, offset: 0.36, easing: "ease-in" },
    ...away(far, 0.48),
  ] }),
  // Three thrusts with its sword.
  espadon: (far) => ({ time: 3500, steps: [
    { transform: "none" },
    ...[0.06, 0.16, 0.26].flatMap((offset) => [
      { transform: "translate(14%, 0) rotate(-3deg)", offset },
      { transform: "translate(-4%, 0) rotate(3deg)", offset: offset + 0.05 },
    ]),
    ...away(far, 0.5),
  ] }),
  // Wakes up slowly.
  merlan: (far) => ({ time: 3900, steps: [
    { transform: "none", easing: "ease-in-out" },
    { transform: "translate(0, 8px) rotate(7deg)", offset: 0.22, easing: "ease-out" },
    { transform: "translate(-6%, -10px) rotate(-7deg)", offset: 0.28, easing: "ease-in" },
    ...away(far, 0.5),
  ] }),
};

// The end of every flight: far away, turn, swim back, turn.
function away(far, offset, filter = "none") {
  return [
    { transform: `translate(${far}px, -14px) rotate(-5deg)`, filter, offset, easing: "linear" },
    { transform: `translate(${far}px, -14px) scaleX(-1)`, filter, offset: offset + 0.07, easing: "ease-in-out" },
    { transform: "translate(0, 0) scaleX(-1)", filter: "none", offset: 0.93, easing: "linear" },
    { transform: "translate(0, 0)", filter: "none" },
  ];
}

function dart(thing) {
  if (darting.has(thing)) return;
  darting.add(thing);
  thing.classList.add("darting");
  const far = Math.min(thing.offsetWidth * 1.15, window.innerWidth * 0.62);
  const { time, steps } = REACTIONS[thing.dataset.item]?.(far) ?? { time: 2800, steps: [
    { transform: "translate(0, 0)", easing: "ease-out" },
    { transform: "translate(-7%, 2px) rotate(2deg)", offset: 0.09, easing: "cubic-bezier(.5, 0, .6, 1)" },
    ...away(far, 0.35),
  ] };
  const move = thing.querySelector("img").animate(steps, { duration: time });
  move.onfinish = move.oncancel = () => {
    darting.delete(thing);
    thing.classList.remove("darting");
  };
}

/* ---------- The sardines scatter, then regroup ---------- */

// Where each of the six sardines is in sardine.svg, in % : left, top, width, height.
const SARDINES = [[8, 9, 32, 28], [46, 2, 32, 28], [26, 36, 32, 27], [64, 32, 32, 28], [5, 66, 32, 28], [44, 67, 32, 28]];

function scatter(thing) {
  if (darting.has(thing)) return;
  darting.add(thing);
  thing.classList.remove("near");
  const image = thing.querySelector("img");
  const pieces = SARDINES.map(([left, top, width, height], i) => {
    const piece = image.cloneNode();
    piece.className = "piece";
    piece.style.clipPath = `inset(${top}% ${100 - left - width}% ${100 - top - height}% ${left}%)`;
    piece.style.transformOrigin = `${left + width / 2}% ${top + height / 2}%`;
    const away = left + width / 2 < 50 ? -1 : 1;       // the left ones flee to the left
    const up = [-46, -62, -4, 6, 52, 60][i];
    const side = away * [62, 40, 78, 70, 58, 44][i];
    const out = `translate(${side}%, ${up}%) scaleX(${away})`;
    const back = `translate(${side}%, ${up}%) scaleX(${-away})`;
    thing.append(piece);
    piece.animate([
      { transform: "none", easing: "linear" },
      { transform: `scaleX(${away})`, offset: 0.05, easing: "cubic-bezier(.2, .7, .4, 1)" },
      { transform: out, offset: 0.36, easing: "linear" },
      { transform: back, offset: 0.44, easing: "ease-in-out" },
      { transform: `translate(0, 0) scaleX(${-away})`, offset: 0.93, easing: "linear" },
      { transform: "none" },
    ], { duration: 2900 + i * 90, fill: "forwards" });
    return piece;
  });
  image.style.visibility = "hidden";
  setTimeout(() => {
    image.style.visibility = "";
    pieces.forEach((piece) => piece.remove());
    darting.delete(thing);
  }, 2900 + 5 * 90 + 40);
}

/* ---------- The octopus changes colour ---------- */

// How far each colour is from the drawing's own: orange, green, blue, purple, then back.
const OCTOPUS = [0, 38, 105, 200, 270];
let colour = 0;

function changeColour(thing) {
  colour = (colour + 1) % OCTOPUS.length;
  thing.querySelector(".drawing").style.filter = colour ? `hue-rotate(${OCTOPUS[colour]}deg) saturate(1.15)` : "none";
}

// Called by script.js when something is clicked or tapped.
function animateTapped(thing) {
  const item = thing.dataset.item;
  if (item === "poulpe") changeColour(thing);  // not a movement, so it always works
  if (lessMotion.matches) return;
  if (item === "sardine") scatter(thing);
  else if (NAMES[item].fish) dart(thing);
}

/* ---------- The cat's eyes follow the pointer, or the last tap ---------- */

const cat = document.querySelector('[data-item="cat"]');
let lookAt = null;

function moveEyes() {
  const point = lookAt;
  lookAt = null;
  if (!point || lessMotion.matches || window.scrollY > window.innerHeight) return;
  // Nothing happens if cat.svg is replaced by a drawing without a part called "pupils".
  const pupils = cat.querySelector("object")?.contentDocument?.getElementById("pupils");
  if (!pupils) return;
  const box = cat.getBoundingClientRect();
  const x = point.x - (box.left + box.width * 0.48);
  const y = point.y - (box.top + box.height * 0.34);
  const distance = Math.hypot(x, y) || 1;
  const reach = Math.min(distance / 40, 1);
  pupils.style.transform = `translate(${(x / distance) * reach * 4.5}px, ${(y / distance) * reach * 3.5}px)`;
}
function look(event) {
  if (!lookAt) requestAnimationFrame(moveEyes);
  lookAt = { x: event.clientX, y: event.clientY };
}
window.addEventListener("pointermove", (event) => event.pointerType === "mouse" && look(event), { passive: true });
window.addEventListener("pointerdown", look, { passive: true });

/* ---------- 24 / 24: chalk confetti and dancing fish ---------- */

const DANCERS = ["daurade", "rouget", "pataclet", "sar", "saupe"];
let dancing;

// "place" is where it happens: the page, or the window of the games.
function dance(place = document.body) {
  if (lessMotion.matches) return;
  stopDancing();
  const show = document.createElement("div");
  show.className = "show";
  show.setAttribute("aria-hidden", "true");

  const pieces = window.innerWidth < 640 ? 36 : 64;
  for (let i = 0; i < pieces; i++) {
    const confetti = document.createElement("i");
    confetti.className = "confetti";
    confetti.style.cssText = `left: ${Math.random() * 100}%; --shape: ${i % 6}; --drift: ${Math.random() * 80 - 40}px;
      --turn: ${Math.random() * 700 - 350}deg; animation-duration: ${3.8 + Math.random() * 3}s; animation-delay: ${Math.random() * 2.4}s`;
    show.append(confetti);
  }
  const parade = document.createElement("div");
  parade.className = "parade";
  DANCERS.forEach((item, i) => {
    const fish = document.createElement("img");
    fish.src = `drawings/${item}.svg`;
    fish.alt = "";
    fish.style.animationDelay = `${i * -0.16}s`;
    parade.append(fish);
  });
  show.append(parade);
  place.append(show);
  document.body.classList.add("dancing");  // the fish in the sea dance too
  dancing = setTimeout(stopDancing, 9500);
}
function stopDancing() {
  clearTimeout(dancing);
  document.body.classList.remove("dancing");
  document.querySelector(".show")?.remove();
}
