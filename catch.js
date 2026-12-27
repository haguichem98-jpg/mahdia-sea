/*
  THE BIG CATCH. When the visitor finds the fish the cat dreams of, it leaps out of
  the sea, the cat jumps, catches it in mid-air, gobbles it, licks its whiskers and
  dances. A fish bone stays on the quay for every meal.

  To watch it at once, add ?miam to the end of the site address.
*/

const catchWindow = document.getElementById("catch");
const catchStage = document.getElementById("catch-stage");
const catchWords = document.getElementById("catch-words");
let meals = 0;              // since the page was opened
let catchTimers = [];
let catchMoves = [];

// Positions are in % of the stage.
const CAT_HOME = { left: 8, top: 30 };
const LEAP_FROM = { left: 10, top: 28 };
const LEAP_TOP = { left: 34, top: 6 };
const CATCH_AT = { left: 74, top: 27 };     // where the paws meet the fish
const MOUTH = { x: 17.3, y: 20 };           // from the top left corner of the sitting cat

const catchLater = (seconds, run) => catchTimers.push(setTimeout(run, seconds * 1000));
const catchPlace = ({ left, top }) => ({ left: `${left}%`, top: `${top}%` });
const atMouth = () => ({ left: `${CAT_HOME.left + MOUTH.x}%`, top: `${CAT_HOME.top + MOUTH.y}%` });

function catchMove(element, frames, seconds, delay = 0, easing = "linear") {
  const animation = element.animate(frames, { duration: seconds * 1000, delay: delay * 1000, easing, fill: "forwards" });
  catchMoves.push(animation);
  return animation;
}

function catchPiece(className, text = "") {
  const element = document.createElement("div");
  element.className = className;
  element.textContent = text;
  catchStage.append(element);
  return element;
}
function catchPicture(className, file, parent = catchStage) {
  const element = document.createElement("img");
  element.className = className;
  element.src = `drawings/${file}.svg#still`;
  element.alt = "";
  parent.append(element);
  return element;
}

function clearCatch() {
  catchTimers.forEach(clearTimeout);
  catchMoves.forEach((animation) => animation.cancel());
  catchTimers = [];
  catchMoves = [];
  catchStage.replaceChildren();
}

// A new bone on the quay, and a count once there is no more room.
function leaveBone() {
  meals++;
  const bones = document.getElementById("bones");
  if (meals <= 4) {
    const bone = document.createElement("img");
    bone.src = "drawings/arete.svg";
    bone.alt = "";
    bones.append(bone);
  } else {
    bones.dataset.more = `× ${meals}`;
  }
}

function showCatch(item) {
  leaveBone();
  if (gameWindow.open) return;
  close();
  clearCatch();

  catchPiece("catch-sea");
  catchPiece("catch-quay");

  // Three drawings of the cat: sitting, leaping, and happy. One is shown at a time.
  const sitting = catchPiece("catch-cat");
  const face = catchPicture("", "cat", sitting);
  const happy = catchPicture("", "cat-happy", sitting);
  happy.hidden = true;
  const tongue = document.createElement("i");
  tongue.className = "tongue";
  sitting.append(tongue);
  Object.assign(sitting.style, catchPlace(CAT_HOME));
  const leaping = catchPicture("catch-leap", "cat-leap");
  leaping.style.visibility = "hidden";
  const fish = catchPicture("catch-fish", item);
  const smile = () => { face.hidden = true; happy.hidden = false; };

  catchWords.replaceChildren();
  const miam = document.createElement("p");
  miam.className = "miam";
  miam.textContent = "Hop !";
  const names = document.createElement("p");
  names.append(nameOf(item, "french"), " = ", nameOf(item, "arabic"));
  const count = document.createElement("p");
  count.className = "count";
  count.textContent = meals === 1 ? "Premier repas du chat !" : `Repas n° ${meals} du chat !`;
  catchWords.append(miam, names, count);
  catchWords.classList.remove("shown");
  catchWindow.showModal();

  const finish = () => {
    miam.textContent = "Miam !";
    smile();
    fish.hidden = true;
    catchPicture("catch-bone", "arete");
    catchWords.classList.add("shown");
    playPurr();
    playChime();
    if (lessMotion.matches) return;
    sitting.classList.add("dancing-cat");
    for (const [x, delay] of [[8, 0], [44, .5], [27, 1]]) {
      const heart = catchPiece("catch-heart", "♥");
      heart.style.left = `${x}%`;
      heart.style.animationDelay = `${delay}s`;
    }
  };
  if (lessMotion.matches) return finish();

  // It sees the fish and crouches.
  catchMove(sitting, [{ scale: "1 1" }, { scale: "1.1 .84" }], .35, .35);

  // The fish leaps out of the sea, up to the top of its jump.
  fish.style.opacity = 0;
  catchMove(fish, [
    { left: "86%", top: "104%", rotate: "65deg", opacity: 1 },
    { left: "82%", top: "34%", rotate: "20deg", opacity: 1, offset: .7 },
    { ...catchPlace(CATCH_AT), rotate: "-6deg", opacity: 1 },
  ], .95, .55, "ease-out");
  catchLater(.55, () => {
    playSoundOf(item);
    for (let i = 0; i < 9; i++) {
      const drop = catchPiece("catch-drop");
      catchMove(drop, [
        { left: "86%", top: "80%", opacity: 1 },
        { left: `${77 + i * 2}%`, top: `${58 + (i % 3) * 7}%`, opacity: 1, offset: .5 },
        { left: `${73 + i * 3}%`, top: "86%", opacity: 0 },
      ], .8);
    }
  });

  // The cat leaps and catches it…
  catchLater(.75, () => {
    sitting.style.visibility = "hidden";
    leaping.style.visibility = "";
    catchMove(leaping, [
      { ...catchPlace(LEAP_FROM), rotate: "-14deg" },
      { ...catchPlace(LEAP_TOP), rotate: "0deg" },
    ], .75, 0, "cubic-bezier(.2,.7,.4,1)");
  });
  // …falls back with it…
  catchLater(1.55, () => {
    playSoundOf("cat");
    catchMove(leaping, [{ ...catchPlace(LEAP_TOP), rotate: "0deg" }, { ...catchPlace(LEAP_FROM), rotate: "-10deg" }], .55, .1, "cubic-bezier(.6,0,.9,.6)");
    catchMove(fish, [{ ...catchPlace(CATCH_AT), rotate: "-6deg" }, { left: "50%", top: "49%", rotate: "-6deg" }], .55, .1, "cubic-bezier(.6,0,.9,.6)");
  });
  // …and lands, the fish in its mouth.
  catchLater(2.2, () => {
    leaping.style.visibility = "hidden";
    sitting.style.visibility = "";
    catchMove(fish, [{ ...atMouth(), rotate: "-4deg", opacity: 1 }, { ...atMouth(), rotate: "-4deg", opacity: 1 }], .1);
    catchMove(sitting, [{ scale: "1.16 .8" }, { scale: ".95 1.06" }, { scale: "1 1" }], .35);
  });

  // Gobbled in three bites.
  [3, 3.45, 3.9].forEach((time, bite) => catchLater(time, () => {
    const size = [.72, .44, 0][bite];
    catchMove(fish, [{ scale: String(size + .28), rotate: "-10deg" }, { scale: String(size), rotate: bite % 2 ? "-6deg" : "8deg" }], .2);
    catchMove(sitting, [{ scale: "1 1" }, { scale: "1.07 .92" }, { scale: "1 1" }], .25);
    playSoundOf(item);
    smile();
    for (let i = 0; i < 4; i++) {
      const crumb = catchPiece("catch-drop crumbs");
      catchMove(crumb, [{ ...atMouth(), opacity: 1 }, { left: `${CAT_HOME.left + 6 + i * 8}%`, top: "72%", opacity: 0 }], .6);
    }
  }));
  catchLater(3, () => {
    miam.textContent = "Miam !";
    catchWords.classList.add("eating");
  });

  // It licks its whiskers, then dances.
  catchLater(4.3, () => tongue.classList.add("licking"));
  catchLater(5.4, () => {
    tongue.classList.remove("licking");
    finish();
  });
}

document.getElementById("catch-close").addEventListener("click", () => catchWindow.close());
// A tap beside the scene closes it too, once it is over.
catchWindow.addEventListener("click", (event) => {
  if (event.target === catchWindow && catchWords.classList.contains("shown")) catchWindow.close();
});
catchWindow.addEventListener("close", () => {
  if (catchWindow.open) return;   // it arrives late: the next catch has already begun
  clearCatch();
  catchWords.classList.remove("eating", "shown");
});

if (new URLSearchParams(location.search).has("miam")) setTimeout(() => showCatch("rouget"), 500);
