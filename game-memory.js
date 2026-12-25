/*
  GAME 4: "Memory". Six fish, twelve cards: match each drawing with its Arabic name.
  The score is the number of tries, so fewer is better.
*/
{
  const PAIRS = 6;
  let sign, tries, feedback, table, count, pairs, first, waiting;

  function start() {
    count = pairs = 0;
    first = null;
    waiting = null;
    sign = make("div", "sign");
    tries = make("p", "wanted");
    feedback = make("div", "feedback");
    feedback.setAttribute("role", "status");
    sign.append(make("p", "ask", "Trouvez le dessin et son nom arabe"), tries, feedback);
    table = make("div", "memory");
    const chosen = shuffled(allFish).slice(0, PAIRS);
    const deck = shuffled(chosen.flatMap((item) => [{ item, side: "picture" }, { item, side: "name" }]));
    deck.forEach(({ item, side }, i) => table.append(makeCard(item, side, i + 1)));
    gameStage.append(sign, table);
    showTries();
  }

  function makeCard(item, side, number) {
    const box = make("button", "memory-card");
    box.dataset.item = item;
    box.dataset.side = side;
    box.dataset.number = number;
    const inside = make("span", "inside");
    const back = make("span", "back");
    back.append(fishPicture("etoile"));
    const front = make("span", "front");
    front.append(side === "picture" ? fishPicture(item) : arabicName(item, "span"));
    inside.append(back, front);
    box.append(inside);
    label(box);
    box.addEventListener("click", () => turn(box));
    return box;
  }

  // What a screen reader says. A hidden card does not tell its secret.
  function label(box) {
    const { item, side, number } = box.dataset;
    const seen = box.classList.contains("seen");
    box.setAttribute("aria-label", !seen ? `Carte ${number}`
      : side === "picture" ? `Carte ${number}, dessin : ${NAMES[item].french}` : `Carte ${number}, nom : ${NAMES[item].arabic}`);
  }

  function show(box, seen) {
    box.classList.toggle("seen", seen);
    label(box);
  }

  function showTries() {
    showScore(`Essais : ${count}`);
    tries.textContent = `${pairs} / ${PAIRS} paires`;
  }

  function turn(box) {
    // The visitor may go on without waiting for two wrong cards to turn back.
    if (waiting) turnBack();
    if (box.classList.contains("seen")) return;
    show(box, true);
    if (!first) {
      first = box;
      return;
    }
    const other = first;
    first = null;
    count++;
    if (other.dataset.item === box.dataset.item) {
      pairs++;
      const { item } = box.dataset;
      for (const card of [other, box]) card.classList.add("matched");
      playChime();
      const words = make("p", "", `Oui ! ${NAMES[item].french} · `);
      words.append(arabicName(item, "span"));
      feedback.replaceChildren(words);
      if (pairs === PAIRS) later(finish, 1800);
    } else {
      playSoundOf(box.dataset.item);
      feedback.replaceChildren(make("p", "", "Pas encore… regardez bien !"));
      waiting = [other, box];
      const these = waiting;
      later(() => waiting === these && turnBack(), 1700);
    }
    showTries();
  }

  function turnBack() {
    waiting.forEach((box) => show(box, false));
    waiting = null;
  }

  function finish() {
    sign.remove();
    table.remove();
    endGame(count, count <= 9 ? "Quelle mémoire !" : count <= 14 ? "Vous avez une bonne mémoire." : "Les six paires sont réunies.", true);
  }

  addGame({
    id: "memory",
    title: "Memory",
    picture: "sar",
    short: "Chaque dessin a son nom arabe.",
    how: "Retournez deux cartes : un dessin et son nom arabe. Retrouvez les six paires en peu d’essais.",
    points: (count) => `${count} essais`,
    fewerIsBetter: true,
    start,
  });
}
