/*
  GAME 2: "Au marché de Mahdia". Three fish lie on the ice, each with its name in
  one language. Put on each one the label with its name in the other language:
  drag it, or touch the label and then the fish.
*/
{
  const FISH = 6;      // fish in one round, three on each stall
  const AT_ONCE = 3;

  let queue, missed, repeated, points, chosen, waiting, placed, board, stall, tray, feedback;

  function start() {
    queue = shuffled(allFish).slice(0, FISH);
    missed = [];
    repeated = false;
    points = 0;
    board = 0;

    const sign = make("div", "sign");
    feedback = make("div", "feedback");
    feedback.setAttribute("role", "status");
    sign.append(make("p", "ask", "Posez la bonne étiquette sur chaque poisson"), feedback);
    stall = make("div", "stall");
    tray = make("div", "tray");
    const market = make("div", "market");
    market.append(make("div", "awning"), stall, tray);
    gameStage.append(sign, market);
    nextStall();
  }

  function nextStall() {
    if (!queue.length && missed.length && !repeated) {
      // The missed names come back once.
      repeated = true;
      queue = missed;
      missed = [];
    }
    if (!queue.length) return finish();
    const items = queue.splice(0, AT_ONCE);
    placed = 0;
    chosen = waiting = null;
    board++;
    showScore(`Score : ${points} / ${FISH}`);
    feedback.replaceChildren(make("p", "", repeated ? "Encore une fois ceux-là !" : `Étal ${board} / ${Math.ceil(FISH / AT_ONCE)}`));

    stall.replaceChildren(...items.map((item) => {
      // A label chosen first: put it here. Otherwise this fish waits for its label.
      const crate = button("", () => chosen ? attempt(chosen, crate) : wait(waiting === crate ? null : crate), "crate");
      crate.dataset.item = item;
      crate.append(fishPicture(item), nameOf(item, askedSide(), "span", "given"), make("span", "slot", "?"));
      return crate;
    }));
    tray.replaceChildren(...shuffled(items).map(makeLabel));
  }

  function makeLabel(item) {
    const label = make("button", "label");
    label.dataset.item = item;
    label.append(nameOf(item, answerSide()));
    label.setAttribute("aria-pressed", "false");
    let from = null, dragged = false;

    label.addEventListener("pointerdown", (event) => {
      from = { x: event.clientX, y: event.clientY };
      dragged = false;
      label.setPointerCapture(event.pointerId);
    });
    label.addEventListener("pointermove", (event) => {
      if (!from) return;
      const x = event.clientX - from.x, y = event.clientY - from.y;
      if (!dragged && Math.hypot(x, y) < 12) return;   // a shaky finger is still a tap
      dragged = true;
      label.classList.add("dragging");
      label.style.translate = `${x}px ${y}px`;
    });
    const drop = (event) => {
      if (!from) return;
      from = null;
      if (!dragged) return;
      const crate = document.elementsFromPoint(event.clientX, event.clientY).find((el) => el.classList.contains("crate"));
      label.classList.remove("dragging");
      label.style.translate = "";
      if (crate && event.type === "pointerup") attempt(label, crate);
    };
    label.addEventListener("pointerup", drop);
    label.addEventListener("pointercancel", drop);
    label.addEventListener("click", () => {
      if (dragged) { dragged = false; return; }
      if (waiting) return attempt(label, waiting);
      choose(chosen === label ? null : label);
    });
    return label;
  }

  function choose(label) {
    chosen?.setAttribute("aria-pressed", "false");
    chosen = label;
    chosen?.setAttribute("aria-pressed", "true");
  }

  function wait(crate) {
    if (crate?.classList.contains("sold")) return;
    waiting?.classList.remove("waiting");
    waiting = crate;
    waiting?.classList.add("waiting");
  }

  function attempt(label, crate) {
    if (crate.classList.contains("sold")) return;
    const item = crate.dataset.item;
    choose(null);
    wait(null);
    if (label.dataset.item === item) {
      crate.classList.add("sold");
      crate.setAttribute("aria-disabled", "true");
      crate.querySelector(".slot").replaceChildren(nameOf(item, answerSide()));
      label.remove();
      if (!repeated && !crate.dataset.missed) points++;
      showScore(`Score : ${points} / ${FISH}`);
      say("Oui !", item, true);
      playChime();
      if (++placed === stall.children.length) later(nextStall, 1600);
    } else {
      if (!crate.dataset.missed && !repeated) missed.push(item);
      crate.dataset.missed = "1";
      for (const element of [crate, label]) {
        element.classList.remove("no");
        void element.offsetWidth;
        element.classList.add("no");
      }
      say("Pas celui-là :", label.dataset.item);
    }
  }

  function say(text, item, right) {
    const words = make("p", "", `${text} `);
    words.append(nameOf(item, "french"), " = ", nameOf(item, "arabic"));
    if (right) {
      // The cat approves.
      const cat = make("img", "approves");
      cat.src = "drawings/cat-happy.svg";
      cat.alt = "";
      words.prepend(cat);
    }
    feedback.replaceChildren(words);
  }

  function finish() {
    gameStage.replaceChildren();
    endGame(points, points === FISH ? "Le marchand est impressionné !" : "Le marché n’a presque plus de secrets.", points >= FISH / 2);
  }

  addGame({
    id: "marche",
    title: "Au marché de Mahdia",
    picture: "daurade",
    short: "Posez la bonne étiquette sur chaque poisson.",
    how: "Faites glisser chaque étiquette sur le bon poisson. Ou touchez l’étiquette et le poisson, dans l’ordre que vous voulez.",
    bilingual: true,
    points: (points) => `${points} / ${FISH} du premier coup`,
    start,
  });
}
