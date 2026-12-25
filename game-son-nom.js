/*
  GAME 5: "Quel est son nom ?" See a fish and choose its Arabic name from three.
  One point for each name found at the first try. The French name appears afterwards.
*/
{
  const QUESTIONS = 8;
  const NAMES_SHOWN = 3;
  let targets, question, points, tries, answered, sign, feedback, portrait, answers;

  function start() {
    targets = shuffled(allFish).slice(0, QUESTIONS);
    question = points = 0;
    sign = make("div", "sign short");
    feedback = make("div", "feedback");
    feedback.setAttribute("role", "status");
    portrait = make("div", "portrait");
    answers = make("div", "answers");
    gameStage.append(sign, portrait, answers);
    ask();
  }

  function ask() {
    const target = targets[question];
    tries = 0;
    answered = false;
    showScore(`Score : ${points}`);
    feedback.replaceChildren();
    sign.replaceChildren(make("p", "ask", `Quel est son nom ? (${question + 1} / ${QUESTIONS})`), feedback);
    const fish = make("div", "model");
    fish.dataset.item = target;
    fish.append(fishPicture(target));
    portrait.replaceChildren(fish);

    const others = shuffled(allFish.filter((item) => item !== target)).slice(0, NAMES_SHOWN - 1);
    answers.replaceChildren(...shuffled([target, ...others]).map((item) => {
      const answer = make("button", "answer");
      answer.append(arabicName(item, "span"));
      answer.addEventListener("click", () => choose(answer, item));
      return answer;
    }));
  }

  function choose(answer, item) {
    if (answered || answer.classList.contains("wrong")) return;
    const target = targets[question];
    if (item !== target) {
      tries++;
      answer.classList.add("wrong");
      answer.setAttribute("aria-disabled", "true");
      playSoundOf(item);
      feedback.replaceChildren(make("p", "", `Non, ça c’est : ${NAMES[item].french}`));
      return;
    }
    answered = true;
    if (tries === 0) points++;
    showScore(`Score : ${points}`);
    playChime();
    answer.classList.add("right");
    portrait.classList.add("happy");
    feedback.replaceChildren(make("p", "", `Oui ! ${NAMES[item].french}`));
    later(() => {
      portrait.classList.remove("happy");
      question++;
      if (question < QUESTIONS) ask();
      else finish();
    }, 2000);
  }

  function finish() {
    for (const part of [sign, portrait, answers]) part.remove();
    const message = points === QUESTIONS ? "Vous parlez comme un pêcheur de Mahdia !"
      : points >= QUESTIONS / 2 ? "Vous connaissez déjà beaucoup de noms."
      : "Encore une partie, et ces noms seront les vôtres.";
    endGame(points, message, points >= QUESTIONS / 2);
  }

  addGame({
    id: "son-nom",
    title: "Quel est son nom ?",
    picture: "merou",
    short: "Un poisson, trois noms arabes.",
    how: "Regardez le poisson, puis choisissez son nom arabe. Vous pouvez essayer encore si ce n’est pas le bon.",
    points: (points) => `${points} / ${QUESTIONS} du premier coup`,
    start,
  });
}
