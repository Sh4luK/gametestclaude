/* ============================================================
   Rise a Pro — Game state, persistence, derived values
   ============================================================ */
const SAVE_KEY = "riseapro.save.v1";

const State = {
  data: null,

  /* ---------- Create / load ---------- */
  newGame(name, position) {
    const div = DATA.divisions[0];
    const base = {
      name: name || "Fábio Santos",
      position: position || "MEI",
      age: 17,
      divisionIdx: 0,
      week: 1,
      season: 1,
      // resources
      money: 5000,
      energy: 100,
      moral: 70,
      fame: 0.5,
      xp: 0,
      level: 1,
      // attributes 0-99
      attr: this._startAttrs(position || "MEI"),
      potential: 82 + Math.floor(Math.random() * 12), // 82-93
      // career stats
      career: { apps: 0, goals: 0, assists: 0, motm: 0, wins: 0, draws: 0, losses: 0, trophies: 0 },
      season_stats: { apps: 0, goals: 0, assists: 0 },
      starter: false,
      form: 50, // 0-100, affects starter chance
      contract: { club: "VDJ", salary: div.salaryCap, weeksLeft: 30 },
      owned: [],
      // fixtures for current season
      fixtures: [],
      table: [],
      lastMatch: null,
      log: [],
      createdAt: Date.now(),
    };
    base.club = "VDJ";
    this.data = base;
    this._generateSeason();
    // Start as starter for tutorial feel? Base on rating.
    this.data.starter = this.overall() >= div.strength - 8;
    this.save();
    return this.data;
  },

  _startAttrs(pos) {
    // baseline 45-58 with position emphasis
    const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const a = {
      pace: rand(48, 58), shooting: rand(42, 54), passing: rand(46, 56),
      dribbling: rand(46, 56), defending: rand(40, 52), physical: rand(45, 55),
    };
    const emphasis = DATA.positions[pos].key;
    emphasis.forEach((k) => { a[k] = Math.min(72, a[k] + rand(6, 12)); });
    return a;
  },

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      this.data = JSON.parse(raw);
      // safety: regenerate season if fixtures missing
      if (!this.data.fixtures || !this.data.fixtures.length) this._generateSeason();
      return true;
    } catch (e) { return false; }
  },

  save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch (e) {}
  },

  reset() {
    localStorage.removeItem(SAVE_KEY);
    this.data = null;
  },

  /* ---------- Derived ---------- */
  division() { return DATA.divisions[this.data.divisionIdx]; },

  overall() {
    const a = this.data.attr;
    const pos = DATA.positions[this.data.position];
    // weight the key attributes higher
    const keys = Object.keys(a);
    let sum = 0, w = 0;
    keys.forEach((k) => {
      const weight = pos.key.includes(k) ? 2.2 : 1;
      sum += a[k] * weight; w += weight;
    });
    return Math.round(sum / w);
  },

  marketValue() {
    const ovr = this.overall();
    const ageBonus = Math.max(0.4, 1.5 - (this.data.age - 17) * 0.05);
    const tier = 6 - this.division().tier;
    const val = Math.pow(ovr, 2.4) * ageBonus * tier * 0.9;
    return Math.round(val / 1000) * 1000;
  },

  /* ---------- Season / fixtures ---------- */
  _generateSeason() {
    const div = this.division();
    const pool = DATA.clubPool[div.id].filter((c) => c !== "VDJ");
    // choose 9 opponents (round-robin-ish over ~18 weeks)
    const opponents = [];
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    for (let i = 0; i < 9; i++) opponents.push(shuffled[i % shuffled.length]);

    const fixtures = [];
    let wk = 1;
    opponents.forEach((opp, i) => {
      const home = i % 2 === 0;
      fixtures.push({
        week: wk++,
        opp,
        home,
        oppStrength: div.strength + (Math.floor(Math.random() * 14) - 7),
        played: false,
        result: null, // {gf, ga, outcome, goals, assists, rating}
      });
    });
    this.data.fixtures = fixtures;
    this.data.week = 1;
    this._buildTable();
  },

  _buildTable() {
    const div = this.division();
    const clubs = DATA.clubPool[div.id];
    const table = clubs.map((c) => ({
      club: c,
      p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0,
      strength: c === "VDJ" ? this.overall() + 6 : div.strength + (Math.floor(Math.random() * 12) - 6),
      me: c === "VDJ",
    }));
    this.data.table = table;
  },

  nextFixture() {
    return this.data.fixtures.find((f) => !f.played) || null;
  },

  /* Simulate other results in the league for a matchday */
  simulateOthers(playedOpp) {
    const t = this.data.table;
    const clubs = t.filter((c) => c.club !== "VDJ" && c.club !== playedOpp);
    // pair them randomly
    const shuffled = [...clubs].sort(() => Math.random() - 0.5);
    for (let i = 0; i + 1 < shuffled.length; i += 2) {
      const A = shuffled[i], B = shuffled[i + 1];
      const gA = this._poissonGoals(A.strength, B.strength);
      const gB = this._poissonGoals(B.strength, A.strength);
      this._applyTable(A.club, gA, gB);
      this._applyTable(B.club, gB, gA);
    }
  },

  _poissonGoals(atk, def) {
    const lambda = Math.max(0.2, 1.4 + (atk - def) / 30);
    let g = 0, p = Math.exp(-lambda), c = p, u = Math.random();
    while (u > c && g < 6) { g++; p *= lambda / g; c += p; }
    return g;
  },

  _applyTable(club, gf, ga) {
    const row = this.data.table.find((r) => r.club === club);
    if (!row) return;
    row.p++; row.gf += gf; row.ga += ga;
    if (gf > ga) { row.w++; row.pts += 3; }
    else if (gf === ga) { row.d++; row.pts += 1; }
    else row.l++;
  },

  sortedTable() {
    return [...this.data.table].sort((a, b) =>
      b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf
    );
  },

  /* ---------- Resource helpers ---------- */
  addMoney(v) { this.data.money = Math.max(0, this.data.money + v); },
  addEnergy(v) { this.data.energy = Math.max(0, Math.min(100, this.data.energy + v)); },
  addMoral(v) { this.data.moral = Math.max(0, Math.min(100, this.data.moral + v)); },
  addFame(v) { this.data.fame = Math.max(0, Math.round((this.data.fame + v) * 10) / 10); },
  addForm(v) { this.data.form = Math.max(0, Math.min(100, this.data.form + v)); },

  addXP(v) {
    this.data.xp += v;
    let leveled = false;
    while (this.data.xp >= this.xpForLevel(this.data.level)) {
      this.data.xp -= this.xpForLevel(this.data.level);
      this.data.level++;
      leveled = true;
    }
    return leveled;
  },
  xpForLevel(lvl) { return 80 + lvl * 40; },

  log(msg, type = "info") {
    this.data.log.unshift({ msg, type, week: this.data.week, season: this.data.season, t: Date.now() });
    if (this.data.log.length > 40) this.data.log.pop();
  },
};
