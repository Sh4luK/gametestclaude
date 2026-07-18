/* ============================================================
   Rise a Pro — Main controller
   ============================================================ */
const Game = {
  init() {
    const loaded = State.load();
    if (loaded) {
      this.bindNav();
      Screens.render("partida");
    } else {
      this.showIntro();
    }
    this.clock();
  },

  clock() {
    const tick = () => {
      const d = new Date();
      const t = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
      UI.el("sbTime").textContent = t;
    };
    tick();
    setInterval(tick, 20000);
  },

  bindNav() {
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => Screens.render(btn.dataset.screen));
    });
  },

  /* ---------- New game intro ---------- */
  showIntro() {
    UI.el("screen").innerHTML = `
      <div class="screen-pad" style="padding-top:30px">
        <div class="stadium" style="border-radius:18px;margin-bottom:20px">
          <div class="stadium-title" style="margin-left:18px">RISE A <span class="accent">PRO</span></div>
        </div>
        <p class="scr-sub" style="text-align:center;font-size:.95rem">Comece do zero e vire uma estrela do futebol. Treine, jogue partidas, suba de divisão e construa sua fama.</p>

        <div class="section-label">Seu Nome</div>
        <input id="introName" class="mv-choice" style="width:100%;background:#0e1728;font-weight:700"
          value="Fábio Santos" maxlength="20" />

        <div class="section-label">Sua Posição</div>
        <div class="train-grid" id="posGrid">
          <button class="train-card" data-pos="ATA"><div class="train-ic">🎯</div><div class="train-name">Atacante</div><div class="train-cur">Gols e velocidade</div></button>
          <button class="train-card" data-pos="MEI"><div class="train-ic">🎩</div><div class="train-name">Meio-campo</div><div class="train-cur">Passe e drible</div></button>
          <button class="train-card" data-pos="ZAG"><div class="train-ic">🛡️</div><div class="train-name">Zagueiro</div><div class="train-cur">Defesa e físico</div></button>
        </div>

        <button class="btn-play" id="startBtn" style="margin-top:24px">⚽ COMEÇAR CARREIRA</button>
      </div>`;

    let chosenPos = "MEI";
    const grid = UI.el("posGrid");
    const highlight = () => grid.querySelectorAll("[data-pos]").forEach((b) =>
      b.style.borderColor = b.dataset.pos === chosenPos ? "var(--teal)" : "");
    grid.querySelectorAll("[data-pos]").forEach((b) =>
      b.addEventListener("click", () => { chosenPos = b.dataset.pos; highlight(); }));
    highlight();

    UI.el("startBtn").addEventListener("click", () => {
      const name = UI.el("introName").value.trim() || "Fábio Santos";
      State.newGame(name, chosenPos);
      this.bindNav();
      UI.toast("Bem-vindo à sua carreira! ⚽", "good");
      Screens.render("partida");
    });
  },

  /* ---------- Match flow ---------- */
  playMatch() {
    const s = State.data;
    const fx = State.nextFixture();
    if (!fx) return;
    if (s.energy < 20) { UI.toast("Energia insuficiente! Descanse primeiro.", "bad"); return; }
    // Bench check: if reserve and unlucky, may not start (but let them play with penalty note)
    State.addEnergy(-20);
    State.save();
    Match.start(fx);
  },

  advanceWeek() {
    const s = State.data;
    // weekly salary
    State.addMoney(s.contract.salary);
    s.contract.weeksLeft = Math.max(0, s.contract.weeksLeft - 1);
    // small natural energy recovery + moral drift
    State.addEnergy(15);
    // update starter status based on form
    s.starter = s.form >= 45 || State.overall() >= State.division().strength - 6;
    s.week++;
    // age up occasionally (every 9 weeks ~ mid season handled at season end mostly)
    State.save();

    // Season end?
    if (!State.nextFixture()) {
      Screens.render("partida");
      UI.toast("Temporada concluída! Veja o resultado.", "good");
    } else {
      Screens.render("partida");
    }
  },

  /* ---------- Training ---------- */
  train(attrId) {
    const s = State.data;
    const v = s.attr[attrId];
    if (v >= 99) { UI.toast("Atributo no máximo!", "bad"); return; }
    const cost = Screens.trainCost(v);
    if (s.energy < cost.energy) { UI.toast("Sem energia suficiente!", "bad"); return; }
    if (s.money < cost.money) { UI.toast("Dinheiro insuficiente!", "bad"); return; }

    State.addEnergy(-cost.energy);
    State.addMoney(-cost.money);
    s.attr[attrId] = Math.min(99, v + cost.gain);
    State.addForm(2);
    const at = DATA.attributes.find((a) => a.id === attrId);
    UI.toast(`${at.ic} ${at.name} +${cost.gain}! Agora ${s.attr[attrId]}`, "good");
    State.save();
    Screens.render("treino");
  },

  hardTrain() {
    const s = State.data;
    if (s.energy < 35) { UI.toast("Sem energia suficiente!", "bad"); return; }
    const keys = DATA.positions[s.position].key;
    const attrId = keys[Math.floor(Math.random() * keys.length)];
    if (s.attr[attrId] >= 99) { UI.toast("Atributo-chave no máximo!", "bad"); return; }
    State.addEnergy(-35);
    State.addMoral(-5);
    const gain = 2 + (Math.random() < 0.4 ? 1 : 0);
    s.attr[attrId] = Math.min(99, s.attr[attrId] + gain);
    State.addForm(4);
    const at = DATA.attributes.find((a) => a.id === attrId);
    UI.toast(`🔥 Treino intenso! ${at.name} +${gain}`, "good");
    State.save();
    Screens.render("treino");
  },

  /* ---------- Life ---------- */
  doActivity(id) {
    const s = State.data;
    const a = DATA.lifeActivities.find((x) => x.id === id);
    if (!a) return;
    if (s.money < a.price) { UI.toast("Dinheiro insuficiente!", "bad"); return; }
    if (a.price) State.addMoney(-a.price);
    if (a.energy) State.addEnergy(a.energy);
    if (a.moral) State.addMoral(a.moral);
    if (a.fame) State.addFame(a.fame);
    UI.toast(`${a.ic} ${a.name} concluído!`, "good");
    State.save();
    Screens.render("vida");
  },

  buyItem(id) {
    const s = State.data;
    const it = DATA.lifeItems.find((x) => x.id === id);
    if (!it || s.owned.includes(id)) return;
    if (s.money < it.price) { UI.toast("Dinheiro insuficiente!", "bad"); return; }
    UI.confirm(
      `Comprar ${it.name}?`,
      `Custo: <b>${UI.moneyFull(it.price)}</b><br>${it.desc}`,
      () => {
        State.addMoney(-it.price);
        State.addFame(it.fame);
        State.addMoral(it.moral);
        s.owned.push(id);
        UI.toast(`${it.ic} ${it.name} comprado! Fama +${it.fame}`, "good");
        State.save();
        Screens.render("vida");
      },
      "Comprar"
    );
  },

  /* ---------- Transfer ---------- */
  transfer() {
    const s = State.data;
    const nextIdx = Math.min(s.divisionIdx + 1, DATA.divisions.length - 1);
    const nextDiv = DATA.divisions[nextIdx];
    const newClub = DATA.clubPool[nextDiv.id][0];
    UI.confirm(
      `Transferência para ${newClub}?`,
      `Você jogará na <b>${nextDiv.name}</b> com salário de <b>${UI.money(nextDiv.salaryCap)}/semana</b>. A temporada recomeça no novo clube.`,
      () => {
        s.divisionIdx = nextIdx;
        s.club = "VDJ"; // player stays as VDJ token in table but represents new club
        s.contract = { club: "VDJ", salary: nextDiv.salaryCap, weeksLeft: 34 };
        s.fame = Math.round((s.fame + 2) * 10) / 10;
        State._generateSeason();
        s.season_stats = { apps: 0, goals: 0, assists: 0 };
        State.log(`Transferência para a ${nextDiv.name}!`, "good");
        UI.toast(`⬆ Bem-vindo à ${nextDiv.name}!`, "good");
        State.save();
        Screens.render("partida");
      },
      "Aceitar"
    );
  },

  /* ---------- Season end ---------- */
  endSeason() {
    const s = State.data;
    const sorted = State.sortedTable();
    const myPos = sorted.findIndex((r) => r.me) + 1;
    const promoted = myPos <= 2 && s.divisionIdx < DATA.divisions.length - 1;
    const champion = myPos === 1;

    if (champion) { s.career.trophies++; }

    // age up each season
    s.age++;
    s.season++;

    let body = `Você terminou em <b>${myPos}º lugar</b> na ${State.division().name}.<br><br>`;
    body += `📊 Temporada: ${s.season_stats.apps} jogos · ${s.season_stats.goals} gols · ${s.season_stats.assists} assist.<br><br>`;

    if (champion) body += `🏆 <b>CAMPEÃO!</b> Que temporada histórica!<br>`;
    if (promoted) {
      s.divisionIdx++;
      body += `⬆ <b>ACESSO!</b> Você subiu para a ${DATA.divisions[s.divisionIdx].name}!`;
      s.contract = { club: "VDJ", salary: DATA.divisions[s.divisionIdx].salaryCap, weeksLeft: 34 };
    } else {
      body += `Continue evoluindo para conquistar o acesso na próxima temporada.`;
    }

    // reset season
    State._generateSeason();
    s.season_stats = { apps: 0, goals: 0, assists: 0 };
    State.addMoral(champion ? 20 : promoted ? 12 : 4);
    State.addFame(champion ? 5 : promoted ? 3 : 0.5);
    State.save();

    UI.modal({
      title: `Temporada ${s.season - 1} Encerrada`,
      body,
      actions: [{ label: "Iniciar Nova Temporada", cls: "btn-teal", onClick: () => Screens.render("partida") }],
    });
  },

  /* ---------- Menu ---------- */
  openMenu() {
    const s = State.data;
    UI.modal({
      title: "Menu",
      body: `${s.name} · Nível ${s.level} · Overall ${State.overall()}<br>Valor de mercado: ${UI.moneyFull(State.marketValue())}`,
      actions: [
        { label: "📅 Calendário", cls: "btn-ghost", onClick: () => Screens.render("calendar") },
        { label: "💾 Progresso salvo automaticamente", cls: "btn-ghost", keepOpen: false },
        { label: "🗑 Reiniciar Carreira", cls: "btn-red", onClick: () => {
            UI.confirm("Reiniciar carreira?", "Todo o progresso será perdido permanentemente.", () => {
              State.reset();
              location.reload();
            }, "Apagar tudo");
          } },
        { label: "Fechar", cls: "btn-ghost" },
      ],
    });
  },
};

document.addEventListener("DOMContentLoaded", () => Game.init());
