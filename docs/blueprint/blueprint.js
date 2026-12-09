// Avatars are drawn by the real renderer in packages/avatars and written to faces.js by
// `pnpm --filter @period/avatars blueprint`, so this page always matches the app.
const MOODS = ["happy", "calm", "energetic", "low", "irritable"];

function drawAvatar(cls, character, mood, size = 64) {
  if (cls === "human") return drawHuman(character, mood, size);
  const svg = PRESETS[`${cls}|${character}|${mood}`];
  if (!svg) throw new Error(`No drawing for ${cls} ${character} ${mood}`);
  return svg.replace(
    "SIZE",
    `class="ava" role="img" aria-label="${character}, ${mood}" width="${size}" height="${size}"`,
  );
}

document.querySelectorAll("[data-avatar]").forEach((el) => {
  const [cls, character, mood, size] = el.dataset.avatar.split("|");
  el.outerHTML = drawAvatar(cls, character, mood, Number(size) || 64);
});

// Avatar sheet: every class, one character each, every mood.
const sheet = document.getElementById("avatar-sheet");
if (sheet) {
  const rows = [
    ["animal", "fox", "Animals"],
    ["human", "maya", "Built faces"],
  ];
  sheet.innerHTML =
    `<div></div>${MOODS.map((m) => `<div class="head">${m}</div>`).join("")}` +
    rows
      .map(
        ([cls, ch, name]) =>
          `<div class="cls">${name}<br><span class="mono" style="font-size:11px;color:#655a5e">${ch}</span></div>` +
          MOODS.map((m) => `<div class="cell">${drawAvatar(cls, ch, m, 72)}</div>`).join(""),
      )
      .join("");
}

// Calendar. The last LOGGED period was 5 to 9 November. The December period (3 to 7) was due and
// never logged, so it is ASSUMED. Today is 9 December, cycle day 7 of the assumed cycle.
function buildCalendar(el) {
  const nov = el.dataset.calendar === "nov";
  const logged = nov ? [5, 6, 7, 8, 9] : [];
  const assumed = nov ? [] : [3, 4, 5, 6, 7];
  const likely = nov ? [] : [31];
  const possible = nov ? [] : [29, 30];
  const fertile = nov ? [] : [14, 15, 16, 17, 18, 19];
  const fposs = nov ? [] : [12, 13, 20, 21];
  const dows = ["M", "T", "W", "T", "F", "S", "S"]
    .map((d) => `<div class="dow">${d}</div>`)
    .join("");
  let cells = "";
  const lead = nov ? 6 : 1; // 1 Nov 2026 is a Sunday, 1 Dec 2026 is a Tuesday
  const days = nov ? 30 : 31;
  for (let i = 0; i < lead; i++) cells += `<div class="d out"></div>`;
  for (let d = 1; d <= days; d++) {
    const c = ["d"];
    if (logged.includes(d)) c.push("logged");
    else if (assumed.includes(d)) c.push("assumed");
    else if (likely.includes(d)) c.push("likely");
    else if (possible.includes(d)) c.push("possible");
    else if (fertile.includes(d)) c.push("fertile");
    else if (fposs.includes(d)) c.push("fposs");
    if (d === 9 && !nov) c.push("today");
    const dot = d === 24 && !nov ? `<span class="dot"></span>` : "";
    cells += `<div class="${c.join(" ")}">${d}${dot}</div>`;
  }
  el.innerHTML = dows + cells;
}
document.querySelectorAll("[data-calendar]").forEach(buildCalendar);

// Builder options and the gallery of built faces.
document.querySelectorAll("[data-builder]").forEach((el) => {
  const key = el.dataset.builder;
  const base = { ...HUMANS.ari };
  el.innerHTML = TRAITS[key]
    .map(
      (v) =>
        `<span class="opt ${base[key] === v ? "sel" : ""}" title="${v}">${drawHuman({ ...base, [key]: v }, "calm", 48)}</span>`,
    )
    .join("");
});
document.querySelectorAll("[data-swatch]").forEach((el) => {
  const key = el.dataset.swatch;
  const palette = key === "hairColor" ? Object.values(HAIR) : SKIN;
  el.innerHTML = palette
    .map(
      (c, i) =>
        `<span class="${i === 3 ? "sel" : ""}" style="background:${c}" title="${TRAITS[key][i]}"></span>`,
    )
    .join("");
});
const gallery = document.getElementById("human-gallery");
if (gallery) {
  gallery.innerHTML = GALLERY.map(({ traits, mood }) => drawHuman(traits, mood, 80)).join("");
}
