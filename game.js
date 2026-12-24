/* The page: draws the state S and handles clicks. Story in story.js, rules in rules.js. */
const app = document.getElementById("app"), say = document.getElementById("say");
const RUN = "moustrix-climb-run", FOUND = "moustrix-climb-endings";
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private window: play on without it */ } }
};
let S = null, found = store.get(FOUND) || [], asking = false, busy = false;
if (!Array.isArray(found)) found = [];

const signed = n => (n < 0 ? "−" + -n : "+" + n);
const metres = n => n.toLocaleString("en-GB") + " m";
const told = x => (typeof x === "function" ? x(S) : x);
const paras = a => a.map(t => `<p>${t}</p>`).join("");
const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");

/* ---------- pieces ---------- */
function ridge() {
  const n = SCENES.length - 1, W = 1000, H = 100;
  const pts = SCENES.map((s, i) => [i / n * (W - 40) + 20, 92 - s.alt / 5900 * 76]);
  /* three small crags between each pair of stops, always the same ones */
  const crag = (i, j) => Math.sin(i * 7.3 + j * 4.1) * 4 + (j === 2 ? -3 : 2);
  const line = a => a.map((p, i) => {
    if (!i) return "M" + p[0].toFixed(1) + " " + p[1].toFixed(1);
    const q = a[i - 1];
    return [1, 2, 3, 4].map(j => "L" + (q[0] + (p[0] - q[0]) * j / 4).toFixed(1) + " " + (q[1] + (p[1] - q[1]) * j / 4 + (j < 4 ? crag(i, j) : 0)).toFixed(1)).join("");
  }).join("");
  const here = pts[S.scene];
  return `<div class="ridge" role="img" aria-label="Mountain profile: you are at ${scene(S).place}, ${metres(scene(S).alt)}, stop ${S.scene + 1} of ${SCENES.length}">
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
      <path class="land" d="M0 96 ${line(pts).replace("M", "L")} L1000 40 L1000 100 L0 100Z"/>
      <path class="ahead" d="${line(pts)}"/><path class="way" d="${line(pts.slice(0, S.scene + 1))}"/>
      <path class="shard" d="M982 -8 L989 7 L981 19 L974 5Z"/>
    </svg><span class="dot" style="left:${here[0] / W * 100}%;top:${here[1]}%"></span></div>`;
}

function ropeArt() {
  let out = "";
  const total = Math.max(3, S.rope);
  for (let i = 0; i < total; i++) {
    let p = "";
    for (let x = 0; x <= 200; x += 5) p += (x ? "L" : "M") + x + " " + (13 + 8 * Math.sin(x / 13 + i * 6.283 / total)).toFixed(1);
    out += `<path class="${i < S.rope ? "" : "gone"}" d="${p}"/>`;
  }
  return `<svg class="hemp" viewBox="0 0 200 26" preserveAspectRatio="none" aria-hidden="true">${out}</svg>`;
}

function pack() {
  const h = HEROES[S.hero], t = tired(S);
  const things = [S.set.goggles && "snow goggles", S.set.horn && "cow horn", S.set.lute && "lute", S.set.honey && !S.set.gave && "honey"].filter(Boolean);
  const pips = Array.from({ length: MAX_FATIGUE }, (_, i) => `<i class="${i < S.fat ? "on" : ""}"></i>`).join("");
  const heal = S.hero === "beaumont" && S.phase === "choose"
    ? `<button class="act use" data-do="heal" ${S.uses && S.fat ? "" : "disabled"}>Lay on Hands: −2 fatigue (${S.uses} left)</button>`
    : `<span>${h.power}: ${S.uses} left</span>`;
  return `<aside class="pack" aria-label="Your pack">
    <div class="face"><img src="${h.img}" alt=""><div><b>${h.name}</b>${h.role}</div></div>
    <div class="track ${S.fat >= 5 ? "low" : ""}"><b>Fatigue <span>${S.fat} of ${MAX_FATIGUE}, ${FATIGUE[S.fat].toLowerCase()}</span></b><div class="pips">${pips}</div>${t ? `<div class="small">${signed(-t)} to every roll</div>` : ""}</div>
    <div class="track ${S.food < 1 ? "low" : ""}"><b>Rations <span>${S.food || "none"}</span></b><div class="cakes">${"<i></i>".repeat(S.food)}</div></div>
    <div class="track ${S.rope < 2 ? "low" : ""}"><b>Rope <span>${plural(S.rope, "strand")}</span></b>${ropeArt()}</div>
    <div class="more"><div class="what small">${h.powerText}</div>${heal}
      ${S.knot ? "<div>Scout’s Knot: one re-roll</div>" : ""}${things.length ? `<div>Carrying: ${things.join(", ")}</div>` : ""}</div>
  </aside>`;
}

function die(n) {
  return `<svg class="die" viewBox="0 0 100 100" aria-hidden="true">
    <path d="M50 3 L91 27 L91 73 L50 97 L9 73 L9 27Z"/><path d="M50 3 L50 17 M91 27 L82 70 M9 27 L18 70 M50 97 L18 70 M50 97 L82 70 M91 73 L82 70 M9 73 L18 70 M9 27 L50 17 L91 27"/>
    <path class="face" d="M50 17 L82 70 L18 70Z"/><text x="50" y="63">${n}</text></svg>`;
}

const target = c => Math.max(2, Math.min(20, c.d - bonus(S, c)));

function choices() {
  const list = scene(S).choices.map((c, i) => {
    if (!open(S, c)) return "";
    const side = c.k ? `<span class="side">${SKILLS[c.k]}<br>roll ${target(c)}${target(c) < 20 ? " or more" : ""}</span>` : c.go ? `<span class="side">No roll</span>` : "";
    const mine = c.only ? `<span class="mine">Only ${HEROES[S.hero].name}</span>` : "";
    return `<li><button class="choice" data-pick="${i}"><span>${mine}${c.t}</span>${side}</button></li>`;
  }).join("");
  return `<ul class="choices">${list}</ul>`;
}

function rollPanel(c) {
  const sc = scene(S), r = S.roll, extra = sc.bonusText ? sc.bonusText(S) : "";
  if (!r) {
    const add = bonus(S, c);
    const why = [extra && "helped by " + extra, tired(S) && "less for fatigue"].filter(Boolean).join(", ");
    return `<div class="roll">${die("20")}<div><p class="chosen">${c.t}</p><p>Roll ${target(c)}${target(c) < 20 ? " or more" : ""}.</p>
      <p class="small">${SKILLS[c.k]} ${signed(add)} against ${c.d}${why ? " (" + why + ")" : ""}. A 20 always works; a 1 never does.</p></div>
      <div class="row"><button class="act main" data-do="roll">Roll the d20</button>
      ${S.hero === "adrien" && S.uses ? `<button class="act" data-do="twice">Roll with Mage Hand (${S.uses} left)</button>` : ""}
      <button class="act" data-do="back">Choose something else</button></div></div>`;
  }
  const sum = `${r.b !== null ? `Rolled ${r.a} and ${r.b}, kept ${r.die}. ` : ""}${r.die} ${r.add < 0 ? "−" : "+"} ${Math.abs(r.add)}${r.extra ? " + " + r.extra : ""} = ${r.total}, against ${r.need}`;
  const word = r.die === 20 ? "A natural 20!" : r.die === 1 ? "A natural 1." : r.ok ? "You do it." : "Not enough.";
  const help = r.ok ? "" :
    (S.hero === "tete" && S.uses && r.die !== 1 ? `<button class="act" data-do="extra">Add a superiority die (${S.uses} left)</button>` : "") +
    (S.knot ? `<button class="act" data-do="knot">Use the Scout’s Knot and roll again</button>` : "");
  return `<div class="roll">${die(r.die)}<div><p class="verdict ${r.ok ? "yes" : "no"}">${word}</p><p class="small">${sum}</p></div>
    <div class="row"><button class="act main" data-do="accept">See what happens</button>${help}</div></div>`;
}

function foundList() {
  const names = Object.keys(ENDINGS).map(k => `<li>${found.includes(k) ? ENDINGS[k].title : "Not found yet"}</li>`).join("");
  return `<section class="found small"><h3>Endings found: ${found.length} of ${Object.keys(ENDINGS).length}</h3><ul>${names}</ul></section>`;
}

/* ---------- screens ---------- */
function startScreen() {
  const cards = Object.entries(HEROES).map(([k, h]) => `<button class="hero" data-hero="${k}" data-start="${k}">
    <img src="${h.img}" alt="${h.name}, painted portrait"><span class="words"><span class="nm">${h.name}<small>${h.role}</small></span>
    <span>${h.line}</span><span class="skills">${Object.keys(SKILLS).map(s => `<span>${SKILLS[s]} ${signed(h.skill[s])}</span>`).join("")}</span>
    <span class="small"><b>${h.power}</b> (${h.uses} uses). ${h.powerText}</span><span class="pick">Climb as ${h.name}</span></span></button>`).join("");
  return `<div class="page"><header class="cover"><img src="img/lake.jpg" alt="Three mice in winter gear camped by a turquoise mountain lake, with snowy peaks behind">
    <h1>Mouse Vs Nature<small>The Climb so far</small></h1></header>
    <div class="intro"><p>You know how it went at the table. This is how it might have gone: from the maze under the cathedral to the black shard on Stormy’s Peak, with one of you telling it.</p>
    <p class="small">Choose what to risk and roll for it. Keep an eye on three things: at ${MAX_FATIGUE} fatigue you drop, two nights without supper turn you back, and a rope only has so many strands. One climb takes about ten minutes.</p></div>
    <div class="heroes">${cards}</div>${foundList()}</div>`;
}

function topRow() {
  return `<div class="top"><span class="small">Mouse Vs Nature - the Climb so far</span>${asking
    ? `<span class="sure small">Lose this climb? <button class="plain" data-do="restart">Yes, start again</button><button class="plain" data-do="stay">Keep climbing</button></span>`
    : `<button class="plain" data-do="ask">Start again</button>`}</div>`;
}

function playScreen() {
  const sc = scene(S), c = S.choice === null ? null : sc.choices[S.choice];
  let body;
  if (S.phase === "out") {
    const notes = S.out.notes.map(n => `<li class="${n.bad ? "bad" : n.bad === false ? "" : "flat"}">${n.t}</li>`).join("");
    body = `<div class="prose"><p class="chosen">${c.t}</p><p>${told(c[S.out.key].x)}</p></div>${notes ? `<ul class="notes">${notes}</ul>` : ""}
      <div class="row"><button class="act main" data-do="on">${failure(S) ? "You cannot go on" : "Go on"}</button></div>`;
  } else body = `<div class="prose">${paras(sc.text(S))}</div>${S.phase === "roll" ? rollPanel(c) : choices()}`;
  return `<div class="page" data-hero="${S.hero}">${topRow()}${ridge()}<div class="play"><main class="story">
    <p class="where">${sc.place}, ${metres(sc.alt)}</p><h2 tabindex="-1">${sc.title}</h2>${body}</main>${pack()}</div></div>`;
}

function endScreen() {
  const e = ENDINGS[S.end], h = HEROES[S.hero];
  return `<div class="page" data-hero="${S.hero}">${topRow().replace(/<button.*<\/button>/, "")}${ridge()}<div class="finish"><main class="story">
    <p class="where">${e.good ? "You reached the Crack" : "Your climb ends at " + metres(scene(S).alt)}</p><h2 tabindex="-1">${e.title}</h2>
    <div class="prose">${paras(e.text(S))}</div>
    <p class="last">${e.good ? "The book stops here. What comes next happens at the table." : "The mountain does not mind waiting."}</p>
    <p class="small" style="margin-top:14px">${h.name}: ${S.won} of ${plural(S.rolls, "roll")} made, ${plural(S.food, "ration")} and ${plural(S.rope, "strand")} of rope left, ${FATIGUE[S.fat].toLowerCase()}.</p>
    <div class="row"><button class="act main" data-start="${S.hero}">Climb again as ${h.name}</button><button class="act" data-do="restart">Choose another hero</button></div>${foundList()}
  </main><img src="${h.img}" alt="${h.name}"></div></div>`;
}

/* ---------- flow ---------- */
function draw(move) {
  app.innerHTML = !S ? startScreen() : S.phase === "end" ? endScreen() : playScreen();
  store.set(RUN, S);
  if (move === "top") { scrollTo(0, 0); const h = app.querySelector("h2"); if (h) h.focus({ preventScroll: true }); }
  if (move === "roll") {
    const el = app.querySelector(".roll"), b = app.querySelector(".roll .act");
    if (b) b.focus({ preventScroll: true });
    if (el) el.scrollIntoView({ block: "nearest" });
  }
}

function tumble(done) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const box = app.querySelector(".roll"), num = box && box.querySelector("text");
  if (calm || !num) return done();
  busy = true; box.classList.add("rolling");
  box.querySelectorAll("button").forEach(b => { b.disabled = true; });
  const spin = setInterval(() => { num.textContent = d(20); }, 70);
  setTimeout(() => { clearInterval(spin); busy = false; done(); }, 750);
}

function finish(key) {
  S.end = key; S.phase = "end"; note();
}
function note() {
  if (!found.includes(S.end)) { found.push(S.end); store.set(FOUND, found); }
}

const acts = {
  ask() { asking = true; draw(); },
  stay() { asking = false; draw(); },
  restart() { S = null; asking = false; draw(); scrollTo(0, 0); },
  back() { S.phase = "choose"; S.choice = null; draw("choices"); },
  heal() { if (S.uses && S.fat) { S.uses--; S.fat = Math.max(0, S.fat - 2); say.textContent = "Fatigue is now " + S.fat; draw(); } },
  roll(twice) {
    const c = scene(S).choices[S.choice];
    if (twice) S.uses--;
    rollDice(S, c, twice);          /* decided and saved first, so a reload cannot change it */
    store.set(RUN, S);
    tumble(() => { draw("roll"); tell(); });
  },
  twice() { if (S.uses) acts.roll(true); },
  knot() { if (S.knot) { S.knot = 0; acts.roll(false); } },
  extra() { if (S.uses) { S.uses--; S.roll.extra += d(8); judge(S); draw("roll"); tell(); } },
  accept() { settle(S, S.roll.ok ? "win" : "lose"); draw("top"); },
  on() { advance(S); if (S.phase === "end") note(); draw("top"); }
};
function tell() { const r = S.roll; say.textContent = `Rolled ${r.die}, total ${r.total} against ${r.need}. ${r.ok ? "Success." : "Not enough."}`; }

app.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b || b.disabled || busy) return;
  if (b.dataset.start) { S = newGame(b.dataset.start); asking = false; return draw("top"); }
  if (b.dataset.pick) {
    S.choice = +b.dataset.pick; asking = false;
    const c = scene(S).choices[S.choice];
    if (c.end) { finish(c.end); return draw("top"); }
    if (c.go) { settle(S, "go"); return draw("top"); }
    S.phase = "roll"; S.roll = null; return draw("roll");
  }
  if (acts[b.dataset.do]) acts[b.dataset.do]();
});

/* Pick up a climb in progress after a reload or a new version of the page. */
function usable(x) { return x && x.v === 1 && HEROES[x.hero] && SCENES[x.scene] && typeof x.set === "object" ? x : null; }
function boot(data) { S = usable(data && data.S) || usable(store.get(RUN)); draw(); }
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ S }));
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
