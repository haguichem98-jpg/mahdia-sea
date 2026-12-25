/*
  THE SKY: day ("jour"), sunset ("coucher") or night ("nuit"),
  from the visitor's own clock. Sunset moves with the seasons, as in Mahdia.

  To preview, add this to the end of the site address:
    ?ciel=jour   ?ciel=coucher   ?ciel=nuit
*/
const SKIES = { jour: "#6fa3ba", coucher: "#46568a", nuit: "#101f3b" };

function skyAt(date) {
  const day = (date - new Date(date.getFullYear(), 0, 0)) / 86400000;
  const tilt = -23.4 * Math.cos((2 * Math.PI * (day + 10)) / 365) * (Math.PI / 180);
  const halfDay = (12 / Math.PI) * Math.acos(-Math.tan(35.5 * (Math.PI / 180)) * Math.tan(tilt));
  const hour = date.getHours() + date.getMinutes() / 60;
  const noon = 12.3;
  if (hour < noon - halfDay - 0.4 || hour > noon + halfDay + 0.6) return "nuit";
  if (hour > noon + halfDay - 0.9) return "coucher";
  return "jour";
}

function paintSky() {
  const asked = new URLSearchParams(location.search).get("ciel");
  const sky = Object.hasOwn(SKIES, asked) ? asked : skyAt(new Date());
  document.documentElement.dataset.sky = sky;
  document.querySelector('meta[name="theme-color"]').content = SKIES[sky];
}

paintSky();
setInterval(paintSky, 60000);
