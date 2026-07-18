/* ============================================================
   Rise a Pro — Interactive match engine
   ============================================================ */
const Match = {
  active: null,

  start(fixture) {
    const s = State.data;
    const div = State.division();
    this.active = {
      fixture,
      home: fixture.home ? "VDJ" : fixture.opp,
      away: fixture.home ? fixture.opp : "VDJ",
      myGoals: 0,
      oppGoals: 0,
      minute: 0,
      goals: 0,
      assists: 0,
      ratingBase: 6.0,
      ratingDelta: 0,
      commentary: [],
      eventQueue: this._buildTimeline(),
      idx: 0,
      finished: false,
    };
    Screens.renderMatch();
    this.step();
  },

  _buildTimeline() {
    // 5-6 key interactive moments spread over 90'
    const n = 5 + Math.floor(Math.random() * 2);
    const minutes = [];
    for (let i = 0; i < n; i++) {
      minutes.push(10 + Math.floor((80 / n) * i) + Math.floor(Math.random() * 6));
    }
    return minutes.map((m) => ({
      minute: m,
      event: DATA.events[Math.floor(Math.random() * DATA.events.length)],
    }));
  },

  score() {
    const a = this.active;
    const myIsHome = a.home === "VDJ";
    return {
      homeGoals: myIsHome ? a.myGoals : a.oppGoals,
      awayGoals: myIsHome ? a.oppGoals : a.myGoals,
    };
  },

  currentRating() {
    const a = this.active;
    let r = a.ratingBase + a.ratingDelta;
    return Math.max(3.0, Math.min(10, r));
  },

  addCommentary(text, cls = "") {
    this.active.commentary.push({ minute: this.active.minute, text, cls });
  },

  // Advance simulation until next choice or full time
  step() {
    const a = this.active;
    if (a.finished) return;

    if (a.idx >= a.eventQueue.length) {
      // play out remaining minutes then finish
      this._simulateGap(90);
      a.minute = 90;
      this.finish();
      return;
    }

    const next = a.eventQueue[a.idx];
    this._simulateGap(next.minute);
    a.minute = next.minute;
    // present the choice
    Screens.renderMatch();
    Screens.showChoice(next.event);
  },

  // Simulate neutral / opponent events up to target minute
  _simulateGap(targetMinute) {
    const a = this.active;
    const div = State.division();
    const oppStr = a.fixture.oppStrength;
    const myStr = State.overall() + (a.home === "VDJ" ? 4 : 0);

    while (a.minute < targetMinute) {
      a.minute += Math.max(1, Math.floor((targetMinute - a.minute) / 2) + 1);
      if (a.minute > targetMinute) a.minute = targetMinute;

      const roll = Math.random();
      // chance opponent scores, scaled by their strength vs my team
      const oppChance = 0.10 + Math.max(0, (oppStr - myStr)) / 400;
      if (roll < oppChance) {
        a.oppGoals++;
        this.addCommentary(this._pick("goalAgainst"), "goal-against");
      } else if (roll > 0.93) {
        // teammate scores without my involvement
        if (Math.random() < 0.5) {
          a.myGoals++;
          this.addCommentary("Seu time marca! Gol de um companheiro. ⚽", "goal");
          a.ratingDelta += 0.1;
        } else {
          this.addCommentary(this._pick("neutral"));
        }
      }
    }
  },

  // Resolve a player's choice
  resolve(choice) {
    const a = this.active;
    const s = State.data;
    const attrVal = s.attr[choice.attr];
    // success probability based on attribute vs difficulty & opponent
    const oppFactor = (a.fixture.oppStrength - 55) * 0.4;
    const moralBonus = (s.moral - 50) * 0.05;
    const base = attrVal - choice.diff - oppFactor + moralBonus + 8;
    const chance = Math.max(0.12, Math.min(0.92, base / 60 + 0.35));
    const success = Math.random() < chance;

    let ratedText = "";
    if (success) {
      switch (choice.reward) {
        case "goal":
          a.myGoals++; a.goals++; a.ratingDelta += 1.6;
          this.addCommentary(this._pick("goal"), "goal");
          UI.toast("⚽ GOL!", "good");
          break;
        case "assist":
          // assist creates a goal if a follow-up succeeds
          if (Math.random() < 0.7) {
            a.myGoals++; a.assists++; a.ratingDelta += 1.1;
            this.addCommentary(this._pick("assist"), "goal");
            UI.toast("🅰️ Assistência!", "good");
          } else {
            a.ratingDelta += 0.3;
            this.addCommentary("Ótimo passe, mas o companheiro desperdiça!", "big");
          }
          break;
        case "chance":
          a.ratingDelta += 0.5;
          this.addCommentary(this._pick("chance"), "big");
          // chance can convert
          if (Math.random() < 0.35) {
            a.myGoals++; a.goals++; a.ratingDelta += 1.0;
            this.addCommentary(this._pick("goal"), "goal");
            UI.toast("⚽ GOL no rebote!", "good");
          }
          break;
        case "steal":
          a.ratingDelta += 0.6;
          this.addCommentary(this._pick("steal"));
          break;
        case "safe":
        default:
          a.ratingDelta += 0.3;
          this.addCommentary(this._pick("safe"));
      }
    } else {
      a.ratingDelta -= 0.5;
      this.addCommentary(this._pick("fail"));
      // defensive fail may concede
      if ((choice.type === "tackle" || choice.type === "mark" || choice.type === "shoulder") && Math.random() < 0.4) {
        a.oppGoals++;
        this.addCommentary(this._pick("goalAgainst"), "goal-against");
      }
    }

    a.idx++;
    Screens.renderMatch();
    Screens.showContinue();
  },

  _pick(key) {
    const arr = DATA.commentary[key];
    return arr[Math.floor(Math.random() * arr.length)];
  },

  finish() {
    const a = this.active;
    a.finished = true;
    const s = State.data;
    const div = State.division();

    const myGoals = a.myGoals, oppGoals = a.oppGoals;
    let outcome;
    if (myGoals > oppGoals) outcome = "win";
    else if (myGoals === oppGoals) outcome = "draw";
    else outcome = "loss";

    // final rating
    let rating = Math.max(4.0, Math.min(10, this.currentRating() + (outcome === "win" ? 0.4 : outcome === "loss" ? -0.3 : 0)));
    rating = Math.round(rating * 10) / 10;
    const motm = rating >= 8.5 && (outcome !== "loss");

    // Rewards
    const win = outcome === "win";
    let earn = Math.round(div.prize * (win ? 1 : outcome === "draw" ? 0.45 : 0.2) / 4);
    earn += a.goals * Math.round(div.prize * 0.05);
    earn += a.assists * Math.round(div.prize * 0.03);
    if (motm) earn += Math.round(div.prize * 0.08);

    const fameGain = Math.round((a.goals * 0.4 + a.assists * 0.25 + (win ? 0.3 : 0.1) + (motm ? 0.5 : 0)) * 10) / 10;
    const moralGain = (win ? 8 : outcome === "draw" ? 2 : -6) + a.goals * 3 + a.assists * 2;
    const xpGain = 20 + a.goals * 15 + a.assists * 10 + (win ? 15 : 0) + (motm ? 20 : 0);
    const formGain = (win ? 8 : outcome === "draw" ? 2 : -6) + a.goals * 5 + a.assists * 3;

    // Apply
    State.addMoney(earn);
    State.addFame(fameGain);
    State.addMoral(moralGain);
    State.addForm(formGain);
    const leveled = State.addXP(xpGain);

    // career + season stats
    s.career.apps++; s.season_stats.apps++;
    s.career.goals += a.goals; s.season_stats.goals += a.goals;
    s.career.assists += a.assists; s.season_stats.assists += a.assists;
    if (motm) s.career.motm++;
    if (win) s.career.wins++; else if (outcome === "draw") s.career.draws++; else s.career.losses++;

    // record fixture + update league table
    const fx = a.fixture;
    fx.played = true;
    fx.result = { gf: myGoals, ga: oppGoals, outcome, goals: a.goals, assists: a.assists, rating };
    State._applyTable("VDJ", myGoals, oppGoals);
    State.simulateOthers(fx.opp);

    s.lastMatch = {
      opp: fx.opp, home: fx.home, myGoals, oppGoals, outcome,
      goals: a.goals, assists: a.assists, rating, motm,
      earn, fameGain, moralGain, xpGain, leveled,
    };

    State.log(
      `${outcome === "win" ? "Vitória" : outcome === "draw" ? "Empate" : "Derrota"} vs ${fx.opp} ${myGoals}-${oppGoals} · Nota ${rating}`,
      outcome === "win" ? "good" : outcome === "loss" ? "bad" : "info"
    );

    State.save();
    Screens.renderResult(s.lastMatch);
  },

  exit() {
    this.active = null;
    Game.advanceWeek();
  },
};
