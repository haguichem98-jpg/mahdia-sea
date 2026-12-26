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
const CAT_HOME = { left: 10, top: 30 };
const CAT_UP = { left: 25, top: 6 };
const MOUTH = { x: 17.3, y: 20 };   // from the top left corner of the cat

const catchLater = (seconds, run) => catchTimers.push(setTimeout(run, seconds * 1000));
const catchPlace = ({ left, top }) => ({ left: `${left}%`, top: `${top}%` });
const atMouth = (cat) => ({ left: `${cat.left + MOUTH.x}%`, top: `${cat.top + MOUTH.y}%` });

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
function catchPicture(className, file) {
  const element = document.createElement("img");
  element.className = className;
  element.src = `drawings/${file}.svg#still`;
  element.alt = "";
  catchStage.append(element);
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
  const cat = catchPiece("catch-cat");
  const face = document.createElement("img");
  face.alt = "";
  face.src = "drawings/cat.svg#still";
  const tongue = document.createElement("i");
  tongue.className = "tongue";
  cat.append(face, tongue);
  const fish = catchPicture("catch-fish", item);
  Object.assign(cat.style, catchPlace(CAT_HOME));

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
    face.src = "drawings/cat-happy.svg#still";
    fish.hidden = true;
    catchPicture("catch-bone", "arete");
    catchWords.classList.add("shown");
    playPurr();
    playChime();
    if (lessMotion.matches) return;
    cat.classList.add("dancing-cat");
    for (const [x, delay] of [[12, 0], [46, .5], [30, 1]]) {
      const heart = catchPiece("catch-heart", "♥");
      heart.style.left = `${x}%`;
      heart.style.animationDelay = `${delay}s`;
    }
  };
  if (lessMotion.matches) return finish();

  // It crouches, ready to jump.
  catchMove(cat, [{ scale: "1 1" }, { scale: "1.08 .88" }, { scale: ".95 1.08" }], .5, .4);

  // The fish leaps out of the sea.
  fish.style.opacity = 0;
  catchMove(fish, [
    { left: "82%", top: "104%", rotate: "70deg", opacity: 1 },
    { left: "70%", top: "24%", rotate: "20deg", opacity: 1, offset: .65 },
    { ...atMouth(CAT_UP), rotate: "-8deg", opacity: 1 },
  ], 1.1, .7, "ease-out");
  catchLater(.7, () => {
    playSoundOf(item);
    for (let i = 0; i < 9; i++) {
      const drop = catchPiece("catch-drop");
      catchMove(drop, [
        { left: "82%", top: "80%", opacity: 1 },
        { left: `${74 + i * 2}%`, top: `${58 + (i % 3) * 7}%`, opacity: 1, offset: .5 },
        { left: `${70 + i * 3}%`, top: "86%", opacity: 0 },
      ], .8);
    }
  });

  // The cat jumps and catches it, then lands.
  catchMove(cat, [catchPlace(CAT_HOME), catchPlace(CAT_UP)], .7, 1.1, "cubic-bezier(.2,.7,.4,1)");
  catchLater(1.8, () => {
    playSoundOf("cat");
    catchMove(cat, [catchPlace(CAT_UP), catchPlace(CAT_HOME)], .6, .25, "cubic-bezier(.6,0,.9,.5)");
    catchMove(fish, [atMouth(CAT_UP), atMouth(CAT_HOME)], .6, .25, "cubic-bezier(.6,0,.9,.5)");
  });
  catchLater(2.65, () => catchMove(cat, [{ scale: "1.14 .84" }, { scale: ".96 1.04" }, { scale: "1 1" }], .3));

  // Gobbled in three bites.
  [3, 3.45, 3.9].forEach((time, bite) => catchLater(time, () => {
    const size = [.7, .4, 0][bite];
    catchMove(fish, [{ scale: String(size + .3), rotate: "-14deg" }, { scale: String(size), rotate: bite % 2 ? "-8deg" : "10deg" }], .2);
    catchMove(cat, [{ scale: "1 1" }, { scale: "1.06 .93" }, { scale: "1 1" }], .25);
    playSoundOf(item);
    face.src = "drawings/cat-happy.svg#still";
    for (let i = 0; i < 4; i++) {
      const crumb = catchPiece("catch-drop crumbs");
      const from = atMouth(CAT_HOME);
      catchMove(crumb, [{ ...from, opacity: 1 }, { left: `${CAT_HOME.left + 6 + i * 8}%`, top: "72%", opacity: 0 }], .6);
    }
  }));
  catchLater(3.05, () => {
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
  clearCatch();
  catchWords.classList.remove("eating", "shown");
});

if (new URLSearchParams(location.search).has("miam")) setTimeout(() => showCatch("rouget"), 500);
