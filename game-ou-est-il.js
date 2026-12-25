/*
  GAME 1: "Où est-il ?" An Arabic name appears; find that fish among six.
  One point for each fish found at the first try. A wrong fish simply says its name.
*/
{
  const QUESTIONS = 8;
  const FISH = 6;
  let targets, question, points, tries, answered, sign, feedback, water;

  function start() {
    targets = shuffled(allFish).slice(0, QUESTIONS);
    question = 0;
    points = 0;
    sign = make("div", "sign");
    feedback = make("div", "feedback");
    feedback.setAttribute("role", "status");
    water = make("div", "water");
    gameStage.append(sign, water);
    ask();
  }

  function ask() {
    const target = targets[question];
    tries = 0;
    answered = false;
    showScore(`Score : ${points}`);
    const label = make("p", "ask", `Où est-il ? (${question + 1} / ${QUESTIONS})`);
    feedback.replaceChildren();
    sign.replaceChildren(label, arabicName(target), feedback);

    const others = shuffled(allFish.filter((item) => item !== target)).slice(0, FISH - 1);
    water.replaceChildren(...shuffled([target, ...others]).map((item, i) => {
      const lane = make("div", "lane");
      const fish = make("button", "swimmer swims");
      fish.dataset.item = item;
      fish.setAttribute("aria-label", `Poisson ${i + 1}`);
      fish.style.cssText = `--time: ${15 + Math.random() * 7}s; --at: ${Math.random().toFixed(2)}`;
      fish.append(fishPicture(item));
      fish.addEventListener("click", () => choose(fish, item));
      lane.append(fish);
      return lane;
    }));
  }

  function choose(fish, item) {
    if (answered) return;
    const target = targets[question];
    if (item !== target) {
      tries++;
      playSoundOf(item);
      react(fish, "no");
      tell(`Non, ça c’est : ${NAMES[item].french}`, item);
      // A little help after two wrong fish.
      if (tries === 2) water.querySelector(`[data-item="${target}"]`).classList.add("hint");
      return;
    }
    answered = true;
    if (tries === 0) points++;
    showScore(`Score : ${points}`);
    playChime();
    water.classList.add("found");
    fish.classList.remove("hint");
    fish.classList.add("right");
    tell(`Oui ! ${NAMES[item].french}`);
    later(() => {
      water.classList.remove("found");
      question++;
      if (question < QUESTIONS) ask();
      else finish();
    }, 2200);
  }

  function react(fish, className) {
    fish.classList.remove(className);
    void fish.offsetWidth;  // lets the movement play again
    fish.classList.add(className);
  }

  function tell(text, item) {
    const line = make("p", "", text);
    feedback.replaceChildren(line);
    if (item) {
      line.append(" · ", arabicName(item, "span"));
    }
  }

  function finish() {
    sign.remove();
    water.remove();
    const message = points === QUESTIONS ? "Vous connaissez tous ces poissons !"
      : points >= QUESTIONS / 2 ? "Vous connaissez bien la mer de Mahdia."
      : "Les poissons sont contents de vous avoir rencontré.";
    endGame(points, message, points >= QUESTIONS / 2);
  }

  addGame({
    id: "ou-est-il",
    title: "Où est-il ?",
    picture: "daurade",
    short: "Un nom arabe, un poisson à trouver.",
    how: "Lisez le nom arabe, puis touchez le bon poisson. Vous pouvez essayer autant de fois que vous voulez.",
    points: (points) => `${points} / ${QUESTIONS} du premier coup`,
    start,
  });
}
