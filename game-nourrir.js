/*
  GAME 3: "Nourrir les poissons". Tap the water to drop crumbs; the fish swim over to eat.
  One point for each crumb eaten. There are 15 handfuls of 3 crumbs. Nothing can be lost.
*/
{
  const HANDFULS = 15;
  const CRUMBS = 3;
  // How fast each one swims to its food. The others swim at 1.
  const APPETITE = { maquereau: 1.5, serre: 1.35, requin: 1.3, espadon: 1.4, seriole: 1.35, merou: 0.7, merlan: 0.6, sole: 0.65, loup: 0.9 };

  let sea, sign, left, feedback, frame, watcher;
  let fish, crumbs, handfuls, points, width, height, lastTime, lastDrop, finished;

  function start() {
    fish = [];
    crumbs = [];
    handfuls = HANDFULS;
    points = 0;
    lastDrop = -999;
    finished = false;

    sign = make("div", "sign");
    left = make("p", "wanted");
    feedback = make("div", "feedback");
    feedback.setAttribute("role", "status");
    sign.append(make("p", "ask", "Touchez l’eau pour jeter des miettes"), left, feedback);
    sea = make("div", "feeding");
    sea.tabIndex = 0;
    sea.setAttribute("role", "button");
    sea.setAttribute("aria-label", "La mer. Appuyez sur Entrée pour jeter des miettes.");
    gameStage.append(sign, sea);
    showLeft();

    width = sea.clientWidth;
    height = sea.clientHeight;
    const many = width < 640 || height < 320 ? 5 : 7;
    shuffled(allFish).slice(0, many).forEach((item, i) => addFish(item, (i + 0.5) / many));

    sea.addEventListener("pointerdown", (event) => {
      const box = sea.getBoundingClientRect();
      drop(event.clientX - box.left, event.clientY - box.top);
    });
    sea.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      if (!event.repeat) drop(width * (0.15 + Math.random() * 0.7), height * (0.1 + Math.random() * 0.4));
    });
    watcher = new ResizeObserver(() => {
      width = sea.clientWidth;
      height = sea.clientHeight;
      fish.forEach(fit);
    });
    watcher.observe(sea);
    sea.focus({ preventScroll: true });

    lastTime = performance.now();
    frame = requestAnimationFrame(move);
  }

  function stop() {
    cancelAnimationFrame(frame);
    watcher?.disconnect();
  }

  function showLeft() {
    showScore(`Score : ${points}`);
    left.textContent = handfuls > 1 ? `Il reste ${handfuls} poignées` : handfuls === 1 ? "Dernière poignée !" : "Le sac est vide";
  }

  /* ---------- The fish ---------- */

  // x and y are the middle of the fish.
  function addFish(item, row) {
    const one = { item, row, way: Math.random() < 0.5 ? 1 : -1, tilt: 0, meals: 0, w: 0, h: 0, food: null, pace: APPETITE[item] ?? 1 };
    one.x = width * (0.25 + Math.random() * 0.5);
    one.y = height * row;
    one.box = make("div", "catchable");
    one.box.dataset.item = item;
    one.turn = make("span", "turn");
    one.picture = fishPicture(item);
    one.turn.append(one.picture);
    one.box.append(one.turn);
    one.picture.addEventListener("load", () => fit(one));
    sea.append(one.box);
    fish.push(one);
    fit(one);
  }

  function fit(one) {
    const { naturalWidth, naturalHeight } = one.picture;
    if (!naturalWidth) return;
    const size = Math.min(Math.min(width * 0.34, 220) / naturalWidth, Math.min(height * 0.2, 120) / naturalHeight);
    one.w = naturalWidth * size;
    one.h = naturalHeight * size;
    one.box.style.width = `${one.w}px`;
    one.box.style.height = `${one.h}px`;
  }

  // The more they eat, the slower they get, so everyone has a share.
  const pace = (one) => one.pace / (1 + one.meals * 0.09);

  /* ---------- The crumbs ---------- */

  function drop(x, y) {
    const now = performance.now();
    if (!handfuls || now - lastDrop < 180) return;
    lastDrop = now;
    handfuls--;
    showLeft();
    for (let i = 0; i < CRUMBS; i++) {
      const crumb = { x: x + (i - 1) * 24 + Math.random() * 12 - 6, y: y + Math.random() * 26 - 13, swing: Math.random() * 6, speed: 30 + Math.random() * 16, born: now };
      crumb.x = Math.min(Math.max(crumb.x, 12), width - 12);
      crumb.y = Math.max(crumb.y, 8);
      crumb.box = make("i", "crumb");
      sea.append(crumb.box);
      crumbs.push(crumb);
    }
  }

  function eat(one, crumb) {
    crumb.box.remove();
    crumbs = crumbs.filter((other) => other !== crumb);
    points++;
    one.meals++;
    showLeft();
    playSoundOf(one.item);
    const words = make("p", "", `Miam ! ${NAMES[one.item].french} · `);
    words.append(arabicName(one.item, "span"));
    feedback.replaceChildren(words);
    if (lessMotion.matches) return;
    one.turn.animate([{ scale: 1 }, { scale: "1.12 .92" }, { scale: 1 }], 260);
    // A heart from time to time.
    if (one.meals % 3 === 0) {
      const heart = make("i", "puff thanks");
      heart.style.cssText = "--shape: 0; --x: 50%; --y: -20%";
      one.box.append(heart);
      heart.addEventListener("animationend", () => heart.remove());
    }
  }

  // Each crumb goes to the fish that can reach it first.
  function shareFood() {
    fish.forEach((one) => { one.food = null; });
    const wishes = [];
    for (const one of fish) {
      if (!one.w) continue;
      for (const crumb of crumbs) wishes.push([Math.hypot(crumb.x - one.x, crumb.y - one.y) / pace(one), one, crumb]);
    }
    const taken = new Set();
    for (const [, one, crumb] of wishes.sort((a, b) => a[0] - b[0])) {
      if (one.food || taken.has(crumb)) continue;
      one.food = crumb;
      taken.add(crumb);
    }
  }

  /* ---------- Every frame ---------- */

  function move(now) {
    frame = requestAnimationFrame(move);
    const time = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const calm = lessMotion.matches;

    for (const crumb of crumbs) {
      if (!calm) crumb.y += crumb.speed * time;
      crumb.box.style.transform = `translate(${crumb.x + (calm ? 0 : Math.sin(now / 420 + crumb.swing) * 5)}px, ${crumb.y}px)`;
    }
    // A crumb that reaches the bottom is for the crabs.
    for (const crumb of crumbs.filter(({ y }) => y > height + 8)) crumb.box.remove();
    crumbs = crumbs.filter(({ y }) => y <= height + 8);

    shareFood();
    for (const one of fish) {
      if (!one.w) continue;
      const { food } = one;
      let tilt = 0;
      if (food && calm) {
        // Without movement: the nearest fish simply eats it after a moment.
        if (now - food.born > 700) eat(one, food);
      } else if (food) {
        const side = food.x - one.x;
        if (side * one.way < -one.w * 0.12) one.way *= -1;
        const x = food.x - (one.x + one.way * one.w * 0.43);
        const y = food.y - one.y;
        const distance = Math.hypot(x, y);
        const step = Math.min(135 * pace(one) * time, distance);
        if (distance < 13) {
          eat(one, food);
        } else {
          one.x += (x / distance) * step;
          one.y += (y / distance) * step;
          tilt = (y / distance) * 22;
        }
      } else if (!calm) {
        // Nothing to eat: a quiet swim, back to its own depth.
        one.x += one.way * 24 * one.pace * time;
        one.y += (height * one.row - one.y) * (1 - Math.exp(-time * 0.5));
        if (one.x < one.w / 2 + 4) one.way = 1;
        if (one.x > width - one.w / 2 - 4) one.way = -1;
      }
      if (!calm) giveRoom(one, time);
      one.x = Math.min(Math.max(one.x, one.w * 0.1), width - one.w * 0.1);
      one.y = Math.min(Math.max(one.y, one.h * 0.4), height - one.h * 0.4);
      one.tilt += (tilt - one.tilt) * (1 - Math.exp(-time * 8));
      const size = 1 + Math.min(one.meals, 12) * 0.02;  // they grow a little
      one.box.style.transform = `translate(${one.x - one.w / 2}px, ${one.y - one.h / 2}px)`;
      one.turn.style.transform = `scaleX(${one.way}) rotate(${one.tilt}deg) scale(${size})`;
    }

    if (!handfuls && !crumbs.length && !finished) {
      finished = true;
      later(finish, 1300);
    }
  }

  // Fish gently push each other away, so that they do not hide one another.
  function giveRoom(one, time) {
    for (const other of fish) {
      if (other === one || !other.w) continue;
      const x = one.x - other.x;
      const y = one.y - other.y;
      if (Math.abs(x) > (one.w + other.w) * 0.45 || Math.abs(y) > (one.h + other.h) * 0.45) continue;
      one.y += (y >= 0 ? 1 : -1) * 38 * time * (one.food ? 0.4 : 1);
    }
  }

  function finish() {
    stop();
    sign.remove();
    sea.remove();
    const hungriest = fish.reduce((best, one) => (one.meals > best.meals ? one : best));
    const all = HANDFULS * CRUMBS;
    endGame(points, points ? `Champion de gourmandise : ${NAMES[hungriest.item].french} (${hungriest.meals}).`
      : "Les poissons n’avaient pas très faim.", points >= all / 2);
  }

  addGame({
    id: "nourrir",
    title: "Nourrir les poissons",
    picture: "pataclet",
    short: "Des miettes pour toute la mer.",
    how: "Touchez l’eau pour jeter des miettes. Les poissons viennent les manger. Visez bien : celles qui tombent au fond sont pour les crabes !",
    points: (points) => `${points} / ${HANDFULS * CRUMBS} miettes mangées`,
    start,
    stop,
  });
}
