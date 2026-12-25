/*
  THE GAMES. This file is the "Jeux" menu and everything the games share:
  the instructions, the score, "Rejouer" and "Retour à la mer".
  Each game has its own file (game-….js) and adds itself with addGame().

  To open the menu at once, add ?jeux to the end of the site address.
  To open one game, add ?jeu= and its name, for example ?jeu=marche
*/

const GAMES = [];
const SCORES = "mahdia-sea-scores-2";
let direction = "french";  // the language of the question; the answer is in the other one
const gameWindow = document.getElementById("games");
const gameStage = document.getElementById("game-stage");
const gamePanel = document.getElementById("game-panel");
const gameScore = document.getElementById("game-score");
const gameSound = document.getElementById("game-sound");
let playing = null;       // the game on the screen
let gameTimers = [];

/* A game is: { id, title, picture, short, how, points, start, stop }
   short: one line for the menu.   how: the instructions.
   points(number): the score in words.   fewerIsBetter: true if a small score wins.
   start(): called when the visitor clicks "Jouer" or "Rejouer".
   stop(): optional, called when the visitor leaves the game. */
function addGame(game) {
  GAMES.push(game);
}

/* ---------- Little tools for the games ---------- */

function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  if (tag === "button") element.type = "button";
  return element;
}
function arabicName(item, tag = "p") {
  const name = make(tag, "arabic", NAMES[item].arabic);
  name.lang = "ar-TN";
  name.dir = "rtl";
  return name;
}
const askedSide = () => direction;
const answerSide = () => (direction === "french" ? "arabic" : "french");
// A fish's name in one of the two languages.
function nameOf(item, side, tag = "span", className = "") {
  if (side === "arabic") {
    const name = arabicName(item, tag);
    if (className) name.classList.add(className);
    return name;
  }
  const name = make(tag, `french ${className}`.trim(), NAMES[item].french);
  name.lang = "fr";
  return name;
}
// The two buttons that choose which language is asked.
function directionSwitch() {
  const group = make("div", "direction");
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "Sens du jeu");
  for (const [side, text] of [["french", "Français → تونسي"], ["arabic", "تونسي → Français"]]) {
    const choice = button(text, () => {
      direction = side;
      for (const other of group.children) other.setAttribute("aria-pressed", String(other === choice));
    });
    choice.dir = "ltr";
    choice.setAttribute("aria-pressed", String(direction === side));
    group.append(choice);
  }
  return group;
}
function fishPicture(item) {
  const image = make("img", "drawing");
  image.src = `drawings/${item}.svg${lessMotion.matches ? "#still" : ""}`;
  image.alt = "";
  image.draggable = false;
  return image;
}
function shuffled(list) {
  const mixed = [...list];
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed;
}
// Like setTimeout, but forgotten when the visitor leaves the game.
function later(action, delay) {
  gameTimers.push(setTimeout(action, delay));
}
function showScore(text) {
  gameScore.textContent = text;
}

/* ---------- Best scores, kept on this device only ---------- */

function bestScores() {
  try {
    return JSON.parse(localStorage.getItem(SCORES)) || {};
  } catch {
    return {};
  }
}
// Remembers the score and answers true if it beats the last best one.
function keepScore({ id, fewerIsBetter }, points) {
  const best = bestScores();
  const last = best[id] ?? (fewerIsBetter ? Infinity : 0);
  if (fewerIsBetter ? points >= last : points <= last) return false;
  const first = best[id] === undefined;
  best[id] = points;
  try {
    localStorage.setItem(SCORES, JSON.stringify(best));
  } catch { /* the games still work */ }
  return !first;
}

/* ---------- The screens ---------- */

function clearGame() {
  gameTimers.forEach(clearTimeout);
  gameTimers = [];
  playing?.stop?.();
  stopDancing();
  gameStage.replaceChildren();
  gamePanel.replaceChildren();
  gamePanel.hidden = true;
  showScore("");
}

function showPanel(...content) {
  gamePanel.replaceChildren(...content);
  gamePanel.hidden = false;
  gamePanel.scrollTop = 0;
  gamePanel.querySelector("h2").focus({ preventScroll: true });
}
function heading(text) {
  const title = make("h2", "", text);
  title.tabIndex = -1;
  return title;
}
function button(text, action, className = "") {
  const element = make("button", className, text);
  element.addEventListener("click", action);
  return element;
}

function showMenu() {
  clearGame();
  playing = null;
  const best = bestScores();
  const list = make("div", "game-list");
  for (const game of GAMES) {
    const choice = button("", () => showInstructions(game), "game-choice");
    choice.append(fishPicture(game.picture), make("strong", "", game.title), make("span", "", game.short));
    if (best[game.id] !== undefined) choice.append(make("span", "best", `Record : ${game.points(best[game.id])}`));
    list.append(choice);
  }
  showPanel(heading("Jeux"), make("p", "", "Choisissez un jeu."), list);
}

function showInstructions(game) {
  clearGame();
  playing = game;
  const choices = make("div", "choices");
  choices.append(button("Jouer", () => startGame(game)), button("Tous les jeux", showMenu, "plain"));
  showPanel(heading(game.title), make("p", "", game.how), ...(game.bilingual ? [directionSwitch()] : []), choices);
}

function startGame(game) {
  clearGame();
  playing = game;
  game.start();
}

// Every game ends here, always with a kind word.
function endGame(points, message, happy) {
  const game = playing;
  const record = keepScore(game, points);
  const choices = make("div", "choices");
  choices.append(button("Rejouer", () => startGame(game)), button("Tous les jeux", showMenu, "plain"));
  showPanel(heading(happy ? "Bravo !" : "Bien joué !"), make("p", "points", game.points(points)),
    make("p", "", record ? `${message} C’est votre meilleur score !` : message), choices);
  if (happy) dance(gameWindow);
}

/* ---------- Opening, and going back to the sea ---------- */

function openGames() {
  close();
  stopFeeding();
  showGameSound();
  gameWindow.showModal();
  document.documentElement.classList.add("in-games");
  // So that the "back" button of a phone returns to the sea.
  if (!history.state?.games) history.pushState({ games: true }, "");
  showMenu();
}
gameWindow.addEventListener("close", () => {
  clearGame();
  playing = null;
  document.documentElement.classList.remove("in-games");
  if (history.state?.games) history.back();
});
window.addEventListener("popstate", () => {
  if (gameWindow.open && !history.state?.games) gameWindow.close();
});
document.getElementById("to-sea").addEventListener("click", () => gameWindow.close());
document.getElementById("play").addEventListener("click", openGames);

/* The same sound button, inside the games. */
function showGameSound() {
  gameSound.hidden = soundButton.hidden;
  gameSound.classList.toggle("on", soundOn);
  gameSound.setAttribute("aria-label", soundOn ? "Couper le son" : "Activer le son");
}
gameSound.addEventListener("click", () => {
  setSound(!soundOn);
  showGameSound();
});

window.addEventListener("DOMContentLoaded", () => {
  const asked = new URLSearchParams(location.search);
  const game = GAMES.find(({ id }) => id === asked.get("jeu"));
  if (!game && !asked.has("jeux")) return;
  openGames();
  if (game) showInstructions(game);
});
