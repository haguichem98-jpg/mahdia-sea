/*
  GAME 2: "Le pêcheur". Touch or click the fish that carries the name asked for,
  in the other language: the line goes down to it. A wrong fish wriggles free.
  Each fish caught at the first try is one point.
  Nothing is ever caught by itself: only the visitor's tap casts the line.
*/
{
  const QUESTIONS = 6;
  const ROD = { x: 0.96, y: 0.14 };   // the end of the rod in pecheur.svg

  let sea, boat, line, hook, sign, feedback, frame, watcher;
  let targets, question, points, mistakes, repeated, busy, fish;
  let width, height, top;             // the size of the sea; "top" is the surface of the water
  let cols, rows;                     // each fish has its own patch of water, so none overlap
  let hookX, hookY, boatX, lastTime;

  const seconds = (s) => (lessMotion.matches ? 0.001 : s) * 1000;
  const smooth = (t) => t * t * (3 - 2 * t);

  function start() {
    targets = shuffled(allFish).slice(0, QUESTIONS);
    question = points = 0;
    repeated = new Set();
    fish = [];
    busy = null;

    sign = make("div", "sign");
    feedback = make("div", "feedback");
    feedback.setAttribute("role", "status");
    sea = make("div", "fishing");
    boat = make("div", "fisherman");
    boat.append(stillPicture("pecheur"));
    line = make("div", "fishing-line");
    hook = make("div", "hook");
    sea.append(make("div", "fishing-sky"), make("div", "fishing-waves"), line, boat, hook);
    gameStage.append(sign, sea);

    measure(4);
    boatX = (width - boat.offsetWidth) / 2;
    [hookX, hookY] = rest();

    watcher = new ResizeObserver(() => measure(fish.length || 4));
    watcher.observe(sea);
    ask();
    lastTime = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function stop() {
    cancelAnimationFrame(frame);
    watcher?.disconnect();
  }

  function measure(count) {
    width = sea.clientWidth;
    height = sea.clientHeight;
    top = boat.offsetTop + boat.offsetHeight * 0.86;
    sea.style.setProperty("--surface", `${top}px`);
    // One under the other on an upright phone, two by two on wider screens.
    cols = width < 560 && height > width ? 1 : 2;
    rows = Math.ceil(count / cols);
    fish.forEach(fit);
  }

  function patch(one) {
    const w = width / cols;
    const h = (height - top - 8) / rows;
    return { left: (one.cell % cols) * w, top: top + 8 + Math.floor(one.cell / cols) * h, w, h };
  }

  function fit(one) {
    const picture = one.picture;
    if (!picture.naturalWidth) return;
    const room = patch(one);
    const tagHeight = 36;
    const size = Math.min(
      Math.min(room.w * 0.62, 260) / picture.naturalWidth,
      Math.max(room.h - tagHeight - 6, 34) / picture.naturalHeight,
    );
    one.w = picture.naturalWidth * size;
    one.h = picture.naturalHeight * size;
    one.picture.style.width = `${one.w}px`;
    one.picture.style.height = `${one.h}px`;
  }

  function addFish(item, cell) {
    const one = {
      item, cell, w: 0, h: 0, x: 0, y: 0,
      way: Math.random() < 0.5 ? 1 : -1,
      place: Math.random(),                       // 0 to 1, across its patch of water
      speed: 0.07 + Math.random() * 0.06,         // slow enough to touch
      mode: "swim",
    };
    one.box = button("", (event) => { if (!event.detail) cast(one); }, "catchable");
    one.box.dataset.item = item;
    // The finger going down is enough: a swimming fish may have moved when it comes up.
    one.box.addEventListener("pointerdown", (event) => {
      if (event.button === 0) cast(one);
    });
    one.turn = make("span", "turn");
    one.picture = stillPicture(item);
    one.turn.append(one.picture);
    one.tag = nameOf(item, answerSide(), "span", "tag");
    one.box.append(one.turn, one.tag);
    one.picture.addEventListener("load", () => fit(one));
    sea.insertBefore(one.box, line);
    fish.push(one);
    fit(one);
  }

  /* ---------- The questions ---------- */

  function ask() {
    const target = targets[question];
    mistakes = 0;
    showScore(`Score : ${points} / ${QUESTIONS}`);
    feedback.replaceChildren(make("p", "tip", "Touchez le bon poisson."));
    const name = make("p", "wanted");
    name.append(nameOf(target, askedSide(), "span"));
    const count = question < QUESTIONS ? `${question + 1} / ${QUESTIONS}` : "encore une fois";
    sign.replaceChildren(make("p", "ask", `Pêchez (${count})`), name, feedback);

    // A whole new school each time, so that nothing gives the answer away.
    fish.forEach((one) => one.box.remove());
    fish = [];
    const school = shuffled([target, ...shuffled(allFish.filter((item) => item !== target)).slice(0, 3)]);
    measure(school.length);
    school.forEach(addFish);
  }

  // Both names side by side: that is what the game teaches.
  function say(text, item) {
    const words = make("p", "", `${text} `);
    words.append(nameOf(item, "french", "span"), " = ", nameOf(item, "arabic", "span"));
    feedback.replaceChildren(words);
  }

  /* ---------- One cast of the line ---------- */

  function rest() {
    return [boatX + boat.offsetWidth * ROD.x, top + 18];
  }

  function cast(one) {
    if (busy || one.mode !== "swim") return;
    one.mode = "waiting";                          // it stops to look at the hook
    busy = { one, step: "down", since: performance.now(), from: [hookX, hookY] };
  }

  function mouth(one) {
    return [one.x + one.w * (one.way > 0 ? 0.92 : 0.08), one.y + one.h * 0.55];
  }

  function bite(now) {
    const { one } = busy;
    const target = targets[question];
    if (one.item === target) {
      if (!mistakes && question < QUESTIONS) points++;
      showScore(`Score : ${points} / ${QUESTIONS}`);
      say("Bien pêché !", target);
      playChime();
      one.box.classList.remove("hint");
      one.box.classList.add("caught");
      one.mode = "hooked";
      busy = { one, step: "up", since: now, from: [hookX, hookY] };
    } else {
      mistakes++;
      // A missed name comes back once, at the end.
      if (!repeated.has(target)) {
        repeated.add(target);
        targets.push(target);
      }
      say("Non, lui c’est :", one.item);
      playSoundOf(one.item);
      one.box.classList.add("wriggles");
      if (mistakes >= 2) fish.find(({ item }) => item === target)?.box.classList.add("hint");
      busy = { one, step: "no", since: now, from: [hookX, hookY] };
    }
  }

  /* ---------- Every frame ---------- */

  function tick(now) {
    frame = requestAnimationFrame(tick);
    const time = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    for (const one of fish) {
      if (!one.w) continue;
      if (one.mode === "swim" && !lessMotion.matches) {
        one.place += one.way * one.speed * time;
        if (one.place > 1) { one.place = 1; one.way = -1; }
        if (one.place < 0) { one.place = 0; one.way = 1; }
      }
      if (one.mode !== "hooked") {
        const room = patch(one);
        const margin = 6;
        one.x = room.left + margin + one.place * Math.max(room.w - one.w - margin * 2, 0);
        one.y = room.top + Math.max((room.h - one.h - 36) / 2, 0);
      }
    }

    // The boat goes above the fish it is fishing.
    if (busy?.step === "down") {
      const wish = Math.min(Math.max(mouth(busy.one)[0] - boat.offsetWidth * ROD.x, 0), width - boat.offsetWidth);
      boatX += (wish - boatX) * (1 - Math.exp(-time * 9));
    }

    let [toX, toY] = rest();
    if (busy) {
      const { one, step, since, from } = busy;
      const lasts = seconds({ down: 0.45, no: 0.8, back: 0.35, up: 1.1 }[step]);
      const done = Math.min((now - since) / lasts, 1);
      if (step === "down") [toX, toY] = mouth(one);
      if (step === "no") [toX, toY] = mouth(one);
      if (step === "up") [toX, toY] = [rest()[0], top - 10];
      const t = step === "no" ? 1 : smooth(done);
      hookX = from[0] + (toX - from[0]) * t;
      hookY = from[1] + (toY - from[1]) * t;
      if (step === "up") {
        // The mouth stays on the hook, all the way into the boat.
        one.x = hookX - one.w * (one.way > 0 ? 0.92 : 0.08);
        one.y = hookY - one.h * 0.55;
      }
      if (done === 1) finishStep(now);
    } else {
      hookX = toX;
      hookY = toY;
    }

    for (const one of fish) {
      if (!one.w) continue;
      // The button is as wide as the fish or its name, whichever is wider.
      // A long name must not stick out past the edge of the screen.
      const half = one.box.offsetWidth / 2;
      const middle = Math.min(Math.max(one.x + one.w / 2, half + 2), width - half - 2);
      one.box.style.transform = `translate(${middle}px, ${one.y}px) translateX(-50%)`;
      one.turn.style.transform = one.way > 0 ? "" : "scaleX(-1)";
    }

    const rodX = boatX + boat.offsetWidth * ROD.x;
    const rodY = boat.offsetTop + boat.offsetHeight * ROD.y;
    boat.style.transform = `translateX(${boatX}px)`;
    hook.style.transform = `translate(${hookX}px, ${hookY}px)`;
    const long = Math.hypot(hookX - rodX, hookY - 30 - rodY);
    const angle = Math.atan2(rodX - hookX, hookY - 30 - rodY);
    line.style.transform = `translate(${rodX}px, ${rodY}px) rotate(${angle}rad) scaleY(${long / 100})`;
  }

  function finishStep(now) {
    const { one, step } = busy;
    if (step === "down") return bite(now);
    if (step === "no") {
      one.box.classList.remove("wriggles");
      one.mode = "swim";
      busy = { one, step: "back", since: now, from: [hookX, hookY] };
    } else if (step === "back") {
      busy = null;
    } else {
      one.box.classList.add("landed");
      busy = null;
      later(next, 1300);                 // time to read the two names
      // Nothing else can be fished until the next question.
      fish.forEach((other) => { other.mode = other.mode === "hooked" ? "hooked" : "done"; });
    }
  }

  function next() {
    question++;
    if (question < targets.length) return ask();
    stop();
    sign.remove();
    sea.remove();
    endGame(points, points === QUESTIONS ? "Une pêche parfaite !"
      : points >= QUESTIONS / 2 ? "Quelle belle pêche !"
      : "Le pêcheur est content de sa journée.", points >= QUESTIONS / 2);
  }

  addGame({
    id: "le-pecheur",
    title: "Le pêcheur",
    picture: "pecheur",
    short: "Pêchez le même poisson dans l’autre langue.",
    how: "Lisez le nom demandé, puis touchez le poisson qui porte le même nom dans l’autre langue.",
    bilingual: true,
    points: (points) => `${points} / ${QUESTIONS} du premier coup`,
    start,
    stop,
  });
}
