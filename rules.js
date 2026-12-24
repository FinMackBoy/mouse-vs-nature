/* The rules: no page code here, so they can be tested on their own. */
const MAX_FATIGUE = 7, MAX_ROPE = 4;

function newGame(hero) {
  return {
    v: 1, hero, scene: 0, phase: "choose", choice: null, roll: null, out: null, end: null,
    fat: 1, food: 2, rope: 3, hungry: 0, uses: HEROES[hero].uses, knot: 0, set: {}, rolls: 0, won: 0
  };
}

const scene = S => SCENES[S.scene];
const tired = S => (S.fat >= 6 ? 2 : S.fat >= 4 ? 1 : 0);

function open(S, c) {
  if (c.only && c.only !== S.hero) return false;
  if (c.need && !S.set[c.need]) return false;
  if (c.needFood && S.food < c.needFood) return false;
  return true;
}

function bonus(S, c) {
  const sc = scene(S);
  return HEROES[S.hero].skill[c.k] + (sc.bonus ? sc.bonus(S) : 0) - tired(S);
}

const d = n => 1 + Math.floor(Math.random() * n);

/* Roll the d20. A natural 20 always succeeds, a natural 1 always fails. */
function rollDice(S, c, twice) {
  const a = d(20), b = twice ? d(20) : null;
  const die = b === null ? a : Math.max(a, b);
  S.rolls++;
  S.roll = { a, b, die, add: bonus(S, c), extra: 0, need: c.d };
  judge(S);
}
function judge(S) {
  const r = S.roll;
  r.total = r.die + r.add + r.extra;
  r.ok = r.die === 20 || (r.die !== 1 && r.total >= r.need);
}

/* Apply an outcome and list what changed, in words. */
function apply(S, f) {
  const notes = [];
  const fat = n => {
    const before = S.fat;
    S.fat = Math.max(0, Math.min(MAX_FATIGUE, S.fat + n));
    const x = S.fat - before;
    if (x) notes.push({ bad: x > 0, t: (x > 0 ? "+" : "−") + Math.abs(x) + " fatigue" });
  };
  const food = n => {
    const x = Math.max(-S.food, n);
    S.food += x;
    if (x) notes.push({ bad: x < 0, t: (x > 0 ? "+" : "−") + Math.abs(x) + (Math.abs(x) === 1 ? " ration" : " rations") });
    return n - x;
  };
  f = f || {};
  if (f.rope) {
    const before = S.rope;
    S.rope = Math.max(0, Math.min(MAX_ROPE, S.rope + f.rope));
    const x = S.rope - before;
    if (x) notes.push({ bad: x < 0, t: x > 0 ? "Rope mended" : "The rope loses a strand" });
  }
  if (f.food) {
    const short = food(f.food);
    if (short < 0) { notes.push({ bad: true, t: "Not enough food" }); fat(-short); }
  }
  if (f.fat) fat(f.fat);
  if (f.set) Object.assign(S.set, f.set);
  if (f.eat) {
    if (S.food > 0) { S.food--; notes.push({ t: "You eat a ration tonight" }); }
    else { S.hungry++; notes.push({ bad: true, t: "No supper tonight" }); fat(2); }
  }
  return notes;
}

/* Settle the current choice: "go", "win" or "lose". */
function settle(S, key) {
  const c = scene(S).choices[S.choice];
  if (key === "win") S.won++;
  const f = Object.assign({}, c[key].f);
  if (scene(S).night) f.eat = 1;
  S.out = { key, notes: apply(S, f) };
  if (scene(S).after) Object.assign(S, scene(S).after);
  S.phase = "out";
}

function failure(S) {
  if (S.rope <= 0) return "rope";
  if (S.hungry >= 2) return "hunger";
  if (S.fat >= MAX_FATIGUE) return "fatigue";
  return null;
}

function advance(S) {
  const f = failure(S);
  if (f) { S.end = f; S.phase = "end"; return; }
  S.scene++; S.phase = "choose"; S.choice = S.roll = S.out = null;
}
if (typeof module !== "undefined") module.exports = { newGame, scene, open, bonus, rollDice, judge, settle, advance, failure, d };
