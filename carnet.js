/*
  MON CARNET. The fish counter opens a notebook of all the fish: the ones already
  found show their two names, the others are still shadows. Touching one goes to
  it in the sea. Like the counter, it starts empty again on refresh.
*/

const carnet = document.getElementById("carnet");
const carnetList = document.getElementById("carnet-list");

// The fish in the sea, by name.
const fishInSea = (item) => document.querySelector(`.dive [data-item="${item}"], .floor [data-item="${item}"]`);

// The depth sign above a fish, or the sea floor.
function depthOf(item) {
  const here = fishInSea(item);
  if (here.closest(".floor")) return "Au fond de la mer";
  let group = here.closest(".group");
  while (group && !group.classList.contains("zone")) group = group.previousElementSibling;
  return group?.textContent ?? "Dans la mer";
}

function goToFish(item) {
  carnet.close();
  const thing = fishInSea(item);
  thing.scrollIntoView({ block: "center", behavior: lessMotion.matches ? "auto" : "smooth" });
  if (found.has(item)) return;
  // Not found yet: a light shows where it swims. The visitor still has to touch it.
  thing.classList.add("sought");
  setTimeout(() => thing.classList.remove("sought"), 5000);
}

function openCarnet() {
  close();
  stopFeeding();
  carnetList.replaceChildren(...allFish.map((item) => {
    const known = found.has(item);
    const entry = document.createElement("button");
    entry.type = "button";
    entry.className = known ? "entry" : "entry unknown";
    entry.dataset.item = item;
    const picture = document.createElement("img");
    picture.src = `drawings/${item}.svg#still`;
    picture.alt = "";
    picture.loading = "lazy";
    entry.append(picture);
    if (known) {
      entry.append(nameOf(item, "french"), nameOf(item, "arabic"));
    } else {
      const where = document.createElement("span");
      where.className = "where";
      where.textContent = depthOf(item);
      entry.append(where);
      entry.setAttribute("aria-label", `Poisson à découvrir : ${depthOf(item)}`);
    }
    entry.addEventListener("click", () => goToFish(item));
    return entry;
  }));
  document.getElementById("carnet-count").textContent = foundAll()
    ? "Les 24 poissons sont là. Bravo !"
    : `${found.size} poisson${found.size > 1 ? "s" : ""} sur ${allFish.length}. Touchez-en un pour le voir dans la mer.`;
  document.getElementById("carnet-party").hidden = !foundAll();
  carnet.showModal();
  carnet.scrollTop = 0;
}

document.getElementById("counter").addEventListener("click", openCarnet);
document.getElementById("carnet-close").addEventListener("click", () => carnet.close());
document.getElementById("carnet-party").addEventListener("click", () => {
  carnet.close();
  celebrate();
});
carnet.addEventListener("click", (event) => {
  if (event.target === carnet) carnet.close();    // a tap beside the notebook
});
