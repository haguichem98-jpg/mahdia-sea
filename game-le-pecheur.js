/*
  GAME 2: "Le pêcheur". The hook follows the mouse, the finger or the arrow keys.
  Catch the fish asked for. A wrong fish wriggles free and swims away.
  Each fish is worth 3 points, one less for each wrong fish, but never less than 1.
*/
{
  const QUESTIONS = 6;
  const DWELL = 350;                    // the hook must stay on a fish this long (ms)
  const ROD = { x: 0.96, y: 0.14 };   // the end of the rod in pecheur.svg
  const FINGER = 52;                  // the hook stays above the finger, so it can be seen

  let sea, boat, line, hook, sign, feedback, frame, watcher;
  let low, targets, question, points, mistakes, catching, repeated;
  let rows;                           // one fish per row; the same during the whole game
  let width, height, top;             // the size of the sea; "top" is the surface of the water
  let fish, hookX, hookY, aimX, aimY, boatX, lastMove, lastTime;
  const keys = new Set();

  function start() {
    targets = shuffled(allFish).slice(0, QUESTIONS);
    question = points = 0;
    repeated = new Set();
    fish = [];
    catching = null;
    lastMove = -9999;
    keys.clear();

    sign = make("div", "sign");
    feedback = make("div", "feedback");
    feedback.setAttribute("role", "status");
    sea = make("div", "fishing");
    sea.tabIndex = 0;
    sea.setAttribute("role", "application");
    sea.setAttribute("aria-label", "La mer. Les flèches du clavier déplacent l’hameçon.");
    boat = make("div", "fisherman");
    boat.append(fishPicture("pecheur"));
    line = make("div", "fishing-line");
    hook = make("div", "hook");
    sea.append(make("div", "fishing-sky"), make("div", "fishing-waves"), line, boat, hook);
    gameStage.append(sign, sea);

    measure();
    rows = height - top < 420 ? 3 : 4;
    low = height - top < 300;          // a phone on its side: the names overlap the fish a little
    boatX = (width - boat.offsetWidth) / 2;
    hookX = aimX = Math.min(boatX + boat.offsetWidth * ROD.x, width - 20);
    hookY = aimY = top + 34;

    sea.addEventListener("pointermove", aim);
    sea.addEventListener("pointerdown", aim);
    sea.addEventListener("keydown", (event) => {
      if (!event.key.startsWith("Arrow")) return;
      keys.add(event.key);
      event.preventDefault();
    });
    sea.addEventListener("keyup", (event) => keys.delete(event.key));
    sea.addEventListener("blur", () => keys.clear());
    watcher = new ResizeObserver(measure);
    watcher.observe(sea);
    sea.focus({ preventScroll: true });

    ask();
    lastTime = performance.now();
    frame = requestAnimationFrame(move);
  }

  function stop() {
    cancelAnimationFrame(frame);
    watcher?.disconnect();
  }

  function measure() {
    width = sea.clientWidth;
    height = sea.clientHeight;
    top = boat.offsetTop + boat.offsetHeight * 0.86;
    sea.style.setProperty("--surface", `${top}px`);
    fish.forEach(fit);
  }

  function aim(event) {
    if (catching) return;
    const box = sea.getBoundingClientRect();
    aimX = event.clientX - box.left;
    aimY = event.clientY - box.top;
    // Near the bottom the hook comes down to the finger, so it can reach the lowest fish.
    if (event.pointerType !== "mouse") aimY -= FINGER * Math.min(Math.max((height - aimY) / (FINGER * 2), 0), 1);
    lastMove = performance.now();
  }

  /* ---------- The fish ---------- */

  function fit(one) {
    const picture = one.picture;
    if (!picture.naturalWidth) return;
    const room = (height - top - 30) / rows;
    const size = Math.min(Math.min(width * 0.34, 210) / picture.naturalWidth, Math.max(room - (low ? 14 : 46), 24) / picture.naturalHeight);
    one.w = picture.naturalWidth * size;
    one.h = picture.naturalHeight * size;
    one.y = top + 24 + room * (one.lane + 0.5) - (low ? 4 : 16);
    one.box.style.width = `${one.w}px`;
    one.box.style.height = `${one.h}px`;
    one.x = Math.min(Math.max(one.x, -one.w), width);
  }

  function addFish(item, enter) {
    const taken = new Set(fish.map(({ lane }) => lane));
    const lane = shuffled([...Array(rows).keys()]).find((free) => !taken.has(free));
    if (lane === undefined) return;
    const one = { item, lane, way: Math.random() < 0.5 ? 1 : -1, speed: 18 + Math.random() * 16, w: 0, h: 0, y: 0, free: 0 };
    one.box = make("div", "catchable");
    one.box.dataset.item = item;
    one.turn = make("span", "turn");
    one.picture = fishPicture(item);
    one.turn.append(one.picture);
    one.box.append(one.turn, nameOf(item, answerSide(), "span", "tag"));
    one.x = enter ? (one.way > 0 ? -9999 : 9999) : Math.random() * width * 0.65;
    if (enter && lessMotion.matches) one.x = Math.random() * width * 0.65;
    one.picture.addEventListener("load", () => fit(one));
    sea.insertBefore(one.box, hook);
    fish.push(one);
    fit(one);
  }

  function removeFish(one) {
    one.box.remove();
    fish = fish.filter((other) => other !== one);
  }

  /* ---------- The questions ---------- */

  function ask() {
    const target = targets[question];
    mistakes = 0;
    showScore(`Score : ${points} / ${QUESTIONS}`);
    feedback.replaceChildren();
    const name = make("p", "wanted");
    name.append(nameOf(target, askedSide(), "span"));
    const count = question < QUESTIONS ? `${question + 1} / ${QUESTIONS}` : "encore une fois";
    sign.replaceChildren(make("p", "ask", `Attrapez ce poisson (${count})`), name, feedback);

    // The fish asked for must be there: if the sea is full, another one leaves.
    if (!fish.some(({ item }) => item === target)) {
      if (fish.length >= rows) removeFish(fish[0]);
      addFish(target, question > 0);
    }
    const present = () => new Set(fish.map(({ item }) => item));
    while (fish.length < rows) {
      addFish(shuffled(allFish.filter((item) => !present().has(item)))[0], question > 0);
    }
  }

  // Both names side by side: that is what the game teaches.
  function say(text, item) {
    const words = make("p", "", `${text} `);
    words.append(nameOf(item, "french", "span"), " = ", nameOf(item, "arabic", "span"));
    feedback.replaceChildren(words);
  }

  function bite(one, now) {
    const target = targets[question];
    one.way = one.x + one.w / 2 > hookX ? -1 : 1;  // it bites with its mouth
    one.over = 0;
    if (one.item === target) {
      catching = { one, right: true, since: now };
      one.box.classList.remove("hint");
      one.box.classList.add("caught");
      if (!mistakes && question < QUESTIONS) points++;
      showScore(`Score : ${points} / ${QUESTIONS}`);
      say("Bien pêché !", target);
      playChime();
    } else {
      catching = { one, right: false, since: now };
      mistakes++;
      // A missed name comes back once, at the end.
      if (!repeated.has(target)) {
        repeated.add(target);
        targets.push(target);
      }
      one.box.classList.add("wriggles");
      say("Oups :", one.item);
      playSoundOf(one.item);
      if (mistakes === 2) fish.find(({ item }) => item === target)?.box.classList.add("hint");
    }
  }

  /* ---------- Every frame ---------- */

  function move(now) {
    frame = requestAnimationFrame(move);
    const time = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (keys.size && !catching) {
      const step = 300 * time;
      aimX += step * (keys.has("ArrowRight") - keys.has("ArrowLeft"));
      aimY += step * (keys.has("ArrowDown") - keys.has("ArrowUp"));
      lastMove = now;
    }
    aimX = Math.min(Math.max(aimX, 12), width - 12);
    aimY = Math.min(Math.max(aimY, top + 14), height - 14);

    const rodX = boatX + boat.offsetWidth * ROD.x;
    const rodY = boat.offsetTop + boat.offsetHeight * ROD.y;

    if (catching?.right) {
      // Up to the rod, then into the boat.
      const done = Math.min((now - catching.since) / (lessMotion.matches ? 1 : 1500), 1);
      catching.fromX ??= hookX;
      catching.fromY ??= hookY;
      const ease = done * done * (3 - 2 * done);
      hookX = catching.fromX + (rodX - catching.fromX) * ease;
      hookY = catching.fromY + (rodY + 26 - catching.fromY) * ease;
      if (done === 1 && !catching.landed) {
        catching.landed = true;
        catching.one.box.classList.add("landed");
        later(next, 900);
      }
    } else if (catching) {
      if (now - catching.since > 850) {
        const { one } = catching;
        one.box.classList.remove("wriggles");
        one.free = now + 2600;     // it cannot be caught again at once
        one.way *= -1;             // and it runs away from the hook
        catching = null;
      }
    } else {
      const follow = 1 - Math.exp(-time * 13);
      hookX += (aimX - hookX) * follow;
      hookY += (aimY - hookY) * follow;
      // The boat follows slowly.
      const wish = Math.min(Math.max(hookX - boat.offsetWidth * ROD.x, 0), width - boat.offsetWidth);
      boatX += (wish - boatX) * (1 - Math.exp(-time * 2));
    }

    for (const one of fish) {
      if (!one.w) continue;
      if (catching?.one === one) {
        // The mouth stays on the hook.
        const pull = 1 - Math.exp(-time * 22);
        one.x += (hookX - one.w * (one.way > 0 ? 0.9 : 0.1) - one.x) * pull;
        one.y += (hookY - one.y) * pull;
      } else {
        const home = top + 24 + ((height - top - 30) / rows) * (one.lane + 0.5) - (low ? 4 : 16);
        one.y += (home - one.y) * (1 - Math.exp(-time * 3));
        if (!lessMotion.matches) one.x += one.way * one.speed * time * (one.x < 0 || one.x > width - one.w ? 6 : one.free > now + 1200 ? 6 : one.over ? 0.25 : 1);
        if (one.x < 4) one.way = 1;
        if (one.x > width - one.w - 4) one.way = -1;
        // Any part of the fish or its name will do, if the hook stays there a moment.
        const over = !catching && now > one.free && lastMove > 0 &&
          hookX > one.x && hookX < one.x + one.w && hookY > one.y - one.h / 2 && hookY < one.y + one.h / 2 + 40;
        if (!over) one.over = 0;
        else if (!one.over) one.over = now;
        else if (now - one.over > DWELL) bite(one, now);
      }
      one.box.style.transform = `translate(${one.x}px, ${one.y - one.h / 2}px)`;
      one.turn.style.transform = one.way > 0 ? "" : "scaleX(-1)";
    }

    boat.style.transform = `translateX(${boatX}px)`;
    hook.style.transform = `translate(${hookX}px, ${hookY}px)`;
    const newRodX = boatX + boat.offsetWidth * ROD.x;
    const long = Math.hypot(hookX - newRodX, hookY - 30 - rodY);
    const angle = Math.atan2(newRodX - hookX, hookY - 30 - rodY);
    line.style.transform = `translate(${newRodX}px, ${rodY}px) rotate(${angle}rad) scaleY(${long / 100})`;
  }

  function next() {
    removeFish(catching.one);
    catching = null;
    aimX = hookX;
    aimY = top + 34;
    lastMove = -9999;
    question++;
    if (question < targets.length) return ask();
    stop();
    sign.remove();
    sea.remove();
    const all = QUESTIONS;
    endGame(points, points === all ? "Une pêche parfaite !"
      : points >= all / 2 ? "Quelle belle pêche !"
      : "Le pêcheur est content de sa journée.", points >= all / 2);
  }

  addGame({
    id: "le-pecheur",
    title: "Le pêcheur",
    picture: "pecheur",
    short: "Pêchez le même poisson dans l’autre langue.",
    how: "Lisez le nom demandé, puis posez l’hameçon sur le poisson qui porte le même nom dans l’autre langue. Restez dessus un instant.",
    bilingual: true,
    points: (points) => `${points} / ${QUESTIONS} du premier coup`,
    start,
    stop,
  });
}
