/* ============================================================
   Rise a Pro — Screen renderers
   ============================================================ */
const Screens = {
  current: "partida",

  render(name) {
    this.current = name;
    const s = State.data;
    const scr = UI.el("screen");
    scr.scrollTop = 0;

    let html = this.header();
    switch (name) {
      case "partida": html += this.partida(); break;
      case "pessoal": html += this.pessoal(); break;
      case "treino":  html += this.treino(); break;
      case "clube":   html += this.clube(); break;
      case "vida":    html += this.vida(); break;
      case "calendar":html += this.calendar(); break;
    }
    scr.innerHTML = html;
    UI.flash(scr);
    this.bindScreen(name);
    this.syncNav();
  },

  syncNav() {
    document.querySelectorAll(".nav-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.screen === this.current ||
        (this.current === "calendar" && b.dataset.screen === "partida"));
    });
  },

  /* ---------- Shared header ---------- */
  header() {
    const s = State.data;
    const pos = DATA.positions[s.position].label;
    return `
      <div class="pheader">
        <div class="pheader-top">
          <div class="avatar">🧑🏾${'' }<span class="lvl">${s.level}</span></div>
          <div class="pheader-info">
            <div class="pheader-name">${s.name}</div>
            <div class="pheader-sub">${pos} · ${s.age} ANOS · <b>${s.club}</b></div>
          </div>
          <button class="menu-btn" id="menuBtn">☰</button>
        </div>
        <div class="stats-strip">
          <div class="stat-cell">
            <div class="stat-lbl">Saldo</div>
            <div class="stat-val money">${UI.money(s.money)}</div>
          </div>
          <div class="stat-cell">
            <div class="stat-lbl">Energia</div>
            <div class="stat-val energy">⚡${s.energy}%</div>
          </div>
          <div class="stat-cell">
            <div class="stat-lbl">Moral</div>
            <div class="stat-val moral">💚${s.moral}</div>
          </div>
          <div class="stat-cell">
            <div class="stat-lbl">Fama</div>
            <div class="stat-val fame">⭐${s.fame.toFixed(1)}</div>
          </div>
        </div>
      </div>`;
  },

  /* ---------- PARTIDA (home) ---------- */
  partida() {
    const s = State.data;
    const div = State.division();
    const fx = State.nextFixture();

    if (!fx) {
      return `<div class="stadium"><div class="stadium-title">Fim de <span class="accent">Temporada</span></div></div>
        <div class="screen-pad">
          <div class="card">
            <div class="card-head"><div class="card-head-l"><span class="card-head-title">TEMPORADA ${s.season} CONCLUÍDA</span></div></div>
            <p class="scr-sub">Todas as partidas da temporada foram disputadas. Veja o desfecho e inicie a próxima.</p>
            <button class="btn btn-teal btn-block" id="endSeasonBtn" style="margin-top:12px">Encerrar Temporada</button>
          </div>
          ${this.miniTable()}
        </div>`;
    }

    const home = fx.home ? "VDJ" : fx.opp;
    const away = fx.home ? fx.opp : "VDJ";
    const canPlay = s.energy >= 20;

    return `
      <div class="stadium">
        <div class="stadium-title">Próxima <span class="accent">Partida</span></div>
      </div>
      <div class="screen-pad">
        <div class="card card-flush" style="margin-top:14px">
          <div class="card-head">
            <div class="card-head-l"><span class="dot"></span><span class="card-head-title">MATCHDAY</span></div>
            <span class="pill">SEMANA ${s.week}</span>
          </div>
          <div class="match-league">${div.name}</div>
          <div class="match-teams">
            <div class="team">
              <div class="crest home"><span class="crest-inner">${UI.crestFor(home)}</span></div>
              <div class="team-name">${home}</div>
              ${home === "VDJ" ? '<div class="team-loc">CASA</div>' : '<div style="height:20px"></div>'}
            </div>
            <div class="vs">VS</div>
            <div class="team">
              <div class="crest away"><span class="crest-inner">${UI.crestFor(away)}</span></div>
              <div class="team-name">${away}</div>
              ${away === "VDJ" ? '' : ''}
              ${!fx.home ? '<div class="team-loc">FORA</div>' : (away===fx.opp?'<div style="height:20px"></div>':'')}
            </div>
          </div>
          <div class="card-link" id="calLink">Ver Calendário Completo ›</div>
        </div>

        <div class="card">
          <div class="prep-head">
            <div class="prep-ic">🎚️</div>
            <div class="prep-title">PREPARAÇÃO DA PARTIDA</div>
          </div>
          <div class="status-row">
            ${s.starter
              ? `<span class="ok">✔ TITULAR</span><span class="sep">|</span><span class="desc">Você conquistou seu lugar entre os titulares.</span>`
              : `<span class="ok" style="color:var(--gold)">◐ RESERVA</span><span class="sep">|</span><span class="desc">Jogue bem para virar titular (forma ${Math.round(s.form)}).</span>`}
          </div>
          <div class="energy-box">
            <div class="energy-bolt">⚡</div>
            <div class="energy-lbl">ENERGIA</div>
            <div class="energy-big">${s.energy}<small>%</small></div>
            <div class="energy-bar"><i style="width:${s.energy}%"></i></div>
          </div>
          <button class="btn-play" id="playBtn" ${canPlay ? "" : "disabled"}>
            ⚽ ${canPlay ? "JOGAR" : "SEM ENERGIA"} vs <b>${fx.opp}</b>
          </button>
          ${!canPlay ? '<p class="scr-sub" style="text-align:center;margin-top:10px">Descanse na aba Vida para recuperar energia.</p>' : ''}
        </div>

        ${this.miniTable()}
      </div>`;
  },

  miniTable() {
    const sorted = State.sortedTable().slice(0, 5);
    const div = State.division();
    let rows = sorted.map((r, i) => `
      <tr class="${r.me ? "me" : ""}">
        <td><span class="pos-badge">${i + 1}</span></td>
        <td class="name">${UI.crestFor(r.club)} ${r.club}</td>
        <td>${r.p}</td>
        <td>${r.w}-${r.d}-${r.l}</td>
        <td class="pts">${r.pts}</td>
      </tr>`).join("");
    return `
      <div class="section-label">Classificação</div>
      <div class="card card-flush">
        <table class="table">
          <thead><tr><th>#</th><th style="text-align:left">Clube</th><th>J</th><th>V-E-D</th><th>Pts</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="card-link" id="fullTableLink">Ver Classificação e Calendário ›</div>
      </div>`;
  },

  /* ---------- PESSOAL (attributes) ---------- */
  pessoal() {
    const s = State.data;
    const ovr = State.overall();
    const pos = DATA.positions[s.position];
    const c = s.career;
    const potPct = Math.round(((ovr) / s.potential) * 100);

    const attrRows = DATA.attributes.map((at) => {
      const v = s.attr[at.id];
      const key = pos.key.includes(at.id);
      return `
        <div class="attr-row">
          <div class="attr-name">${at.ic} ${at.name}${key ? ' <span class="attr-up">★</span>' : ''}</div>
          <div class="attr-bar ${UI.attrTier(v)}"><i style="width:${v}%"></i></div>
          <div class="attr-val">${v}</div>
        </div>`;
    }).join("");

    return `
      <div class="screen-pad">
        <div class="scr-title">Perfil do Jogador</div>
        <div class="ovr-hero">
          <div class="ovr-badge"><span class="n">${ovr}</span><span class="t">OVERALL</span></div>
          <div class="ovr-meta">
            <h3>${s.name}</h3>
            <p>${pos.label} · ${s.age} anos · Nível ${s.level}</p>
            <div class="potential">
              <span>POT ${s.potential}</span>
              <div class="pot-bar"><i style="width:${potPct}%"></i></div>
            </div>
            <div class="chip-row">
              <span class="chip teal">💰 Valor ${UI.money(State.marketValue())}</span>
              <span class="chip gold">⭐ Fama ${s.fame.toFixed(1)}</span>
            </div>
          </div>
        </div>

        <div class="section-label">Atributos</div>
        <div class="card card-flush attr-list">${attrRows}</div>

        <div class="section-label">Progresso de Nível</div>
        <div class="card card-flush">
          <div class="status-row" style="margin:2px 0 10px">
            <span class="ok" style="color:var(--teal)">NÍVEL ${s.level}</span>
            <span class="sep">|</span>
            <span class="desc">${s.xp} / ${State.xpForLevel(s.level)} XP</span>
          </div>
          <div class="energy-bar"><i style="width:${Math.round(s.xp / State.xpForLevel(s.level) * 100)}%;background:linear-gradient(90deg,var(--blue),var(--teal))"></i></div>
        </div>

        <div class="section-label">Estatísticas de Carreira</div>
        <div class="card card-flush">
          <div class="stat-line"><span>Jogos</span><b>${c.apps}</b></div>
          <div class="stat-line"><span>Gols</span><b class="pos">${c.goals}</b></div>
          <div class="stat-line"><span>Assistências</span><b class="pos">${c.assists}</b></div>
          <div class="stat-line"><span>Melhor em campo (MOTM)</span><b>${c.motm}</b></div>
          <div class="stat-line"><span>V / E / D</span><b>${c.wins} / ${c.draws} / ${c.losses}</b></div>
          <div class="stat-line"><span>Troféus</span><b class="pos">🏆 ${c.trophies}</b></div>
        </div>
      </div>`;
  },

  /* ---------- TREINO ---------- */
  treino() {
    const s = State.data;
    const pos = DATA.positions[s.position];
    const cards = DATA.attributes.map((at) => {
      const v = s.attr[at.id];
      const cost = this.trainCost(v);
      const canAfford = s.energy >= cost.energy && s.money >= cost.money;
      const maxed = v >= 99;
      const key = pos.key.includes(at.id);
      return `
        <button class="train-card ${maxed || !canAfford ? "locked" : ""}" data-train="${at.id}" ${maxed ? "disabled" : ""}>
          <div class="train-ic">${at.ic}</div>
          <div class="train-name">${at.name}${key ? " ★" : ""}</div>
          <div class="train-cur">Atual: <b>${v}</b>${maxed ? " (MÁX)" : ` → ${Math.min(99, v + cost.gain)}`}</div>
          <div class="train-cost">⚡${cost.energy} · ${UI.money(cost.money)}</div>
        </button>`;
    }).join("");

    return `
      <div class="screen-pad">
        <div class="scr-title">Centro de Treino</div>
        <p class="scr-sub">Treine para evoluir seus atributos. Cada treino custa energia e um pouco de dinheiro. Atributos-chave da sua posição (★) evoluem mais rápido.</p>
        <div class="card card-flush" style="margin-top:6px">
          <div class="status-row" style="margin:0">
            <span class="ok" style="color:var(--teal)">⚡ ${s.energy}% ENERGIA</span>
            <span class="sep">|</span>
            <span class="desc">Overall atual: <b style="color:var(--text)">${State.overall()}</b></span>
          </div>
        </div>
        <div class="section-label">Escolha um treino</div>
        <div class="train-grid">${cards}</div>

        <div class="section-label">Sessão Intensa</div>
        <div class="card card-flush">
          <div class="list-row" style="border:none;padding:6px 0">
            <div class="list-ic">🔥</div>
            <div class="list-body">
              <div class="list-title">Treino Puxado</div>
              <div class="list-desc">Evolui um atributo aleatório-chave mais rápido. Custa ⚡35 e -5 moral.</div>
            </div>
          </div>
          <button class="btn btn-teal btn-block" id="hardTrainBtn" ${s.energy >= 35 ? "" : "disabled"} style="margin-top:6px">Treino Intenso (⚡35)</button>
        </div>
      </div>`;
  },

  trainCost(v) {
    // higher attribute = more expensive, smaller gain
    const energy = 12 + Math.floor(v / 12);
    const money = Math.round((50 + v * 6) / 10) * 10;
    const gain = v >= 80 ? 1 : v >= 65 ? 1 : 2;
    return { energy, money, gain };
  },

  /* ---------- CLUBE ---------- */
  clube() {
    const s = State.data;
    const div = State.division();
    const ct = s.contract;
    const sorted = State.sortedTable();
    const myPos = sorted.findIndex((r) => r.me) + 1;
    const promotionZone = 2;

    let rows = sorted.map((r, i) => {
      const zone = i < promotionZone ? "up" : i >= sorted.length - 1 ? "down" : "";
      return `
        <tr class="${r.me ? "me" : ""}">
          <td><span class="pos-badge" style="color:${i < promotionZone ? 'var(--green)' : 'inherit'}">${i + 1}</span></td>
          <td class="name">${UI.crestFor(r.club)} ${r.club}</td>
          <td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td>
          <td>${r.gf - r.ga > 0 ? "+" : ""}${r.gf - r.ga}</td>
          <td class="pts">${r.pts}</td>
        </tr>`;
    }).join("");

    // Transfer offer availability
    const canTransfer = State.overall() >= div.strength + 2 && s.divisionIdx < DATA.divisions.length - 1 && s.fame >= 3;
    const nextDiv = DATA.divisions[Math.min(s.divisionIdx + 1, DATA.divisions.length - 1)];

    return `
      <div class="screen-pad">
        <div class="scr-title">${s.club}</div>
        <p class="scr-sub">${div.name} · Temporada ${s.season}</p>

        <div class="section-label">Seu Contrato</div>
        <div class="card card-flush">
          <div class="stat-line"><span>Clube</span><b>${UI.crestFor(s.club)} ${s.club}</b></div>
          <div class="stat-line"><span>Salário / semana</span><b class="pos">${UI.money(ct.salary)}</b></div>
          <div class="stat-line"><span>Contrato restante</span><b>${ct.weeksLeft} semanas</b></div>
          <div class="stat-line"><span>Sua posição na tabela</span><b>${myPos}º</b></div>
        </div>

        <div class="section-label">Classificação — ${div.name}</div>
        <div class="card card-flush">
          <table class="table">
            <thead><tr><th>#</th><th style="text-align:left">Clube</th><th>J</th><th>V</th><th>E</th><th>D</th><th>SG</th><th>Pts</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
          <p class="scr-sub" style="margin-top:12px">🟢 Zona de acesso (top ${promotionZone}) sobe de divisão no fim da temporada.</p>
        </div>

        <div class="section-label">Mercado de Transferências</div>
        <div class="card card-flush">
          ${canTransfer
            ? `<div class="list-row" style="border:none;padding:4px 0">
                 <div class="list-ic">📈</div>
                 <div class="list-body">
                   <div class="list-title">Proposta de ${DATA.clubPool[nextDiv.id][0]}</div>
                   <div class="list-desc">${nextDiv.name} · Salário ${UI.money(nextDiv.salaryCap)}/sem</div>
                 </div>
               </div>
               <button class="btn btn-teal btn-block" id="transferBtn" style="margin-top:6px">Aceitar Transferência ⬆</button>`
            : `<p class="scr-sub" style="margin:0">Melhore seu overall (≥ ${div.strength + 2}) e sua fama (≥ 3.0) para receber propostas de clubes maiores. Ou suba de divisão com o ${s.club}.</p>`}
        </div>
      </div>`;
  },

  /* ---------- VIDA ---------- */
  vida() {
    const s = State.data;

    const activities = DATA.lifeActivities.map((a) => `
      <div class="list-row">
        <div class="list-ic">${a.ic}</div>
        <div class="list-body">
          <div class="list-title">${a.name}</div>
          <div class="list-desc">${a.desc}${a.price ? " · " + UI.money(a.price) : " · Grátis"}</div>
        </div>
        <div class="list-right">
          <button class="btn btn-ghost btn-sm" data-act="${a.id}" ${s.money < a.price ? "disabled" : ""}>Fazer</button>
        </div>
      </div>`).join("");

    const items = DATA.lifeItems.map((it) => {
      const owned = s.owned.includes(it.id);
      return `
        <div class="list-row">
          <div class="list-ic">${it.ic}</div>
          <div class="list-body">
            <div class="list-title">${it.name}</div>
            <div class="list-desc">${it.desc}</div>
          </div>
          <div class="list-right">
            ${owned
              ? '<span class="chip teal">✔ Comprado</span>'
              : `<button class="btn btn-teal btn-sm" data-buy="${it.id}" ${s.money < it.price ? "disabled" : ""}>${UI.money(it.price)}</button>`}
          </div>
        </div>`;
    }).join("");

    return `
      <div class="screen-pad">
        <div class="scr-title">Vida Fora de Campo</div>
        <p class="scr-sub">Recupere energia e moral, e gaste seu dinheiro em itens de luxo que aumentam sua fama.</p>

        <div class="section-label">Atividades</div>
        <div class="card card-flush">${activities}</div>

        <div class="section-label">Estilo de Vida (Fama)</div>
        <div class="card card-flush">${items}</div>
      </div>`;
  },

  /* ---------- CALENDÁRIO ---------- */
  calendar() {
    const s = State.data;
    const rows = s.fixtures.map((f) => {
      let res, cls;
      if (f.played) {
        const r = f.result;
        cls = r.outcome === "win" ? "res-w" : r.outcome === "draw" ? "res-d" : "res-l";
        res = `${r.gf}-${r.ga}`;
      } else if (f === State.nextFixture()) {
        cls = "res-next"; res = "PRÓX";
      } else { cls = ""; res = "—"; }
      const loc = f.home ? "casa" : "fora";
      return `
        <div class="cal-row">
          <div class="cal-wk">S${f.week}</div>
          <div class="cal-match">
            ${UI.crestFor(f.opp)} vs ${f.opp}
            <div class="cal-opp">${loc}${f.played ? ` · Nota ${f.result.rating} · ${f.result.goals}G ${f.result.assists}A` : ""}</div>
          </div>
          <div class="cal-res ${cls}">${res}</div>
        </div>`;
    }).join("");

    return `
      <div class="screen-pad">
        <div class="scr-title">Calendário</div>
        <p class="scr-sub">${State.division().name} · Temporada ${s.season}</p>
        <div class="card card-flush" style="margin-top:6px">${rows}</div>
        <button class="btn btn-ghost btn-block" id="backPartida" style="margin-top:16px">‹ Voltar para Partida</button>
      </div>`;
  },

  /* ============================================================
     MATCH VIEW
     ============================================================ */
  renderMatch() {
    const a = Match.active;
    const sc = Match.score();
    const home = a.home, away = a.away;
    const rating = Match.currentRating().toFixed(1);

    let cmt = a.commentary.slice().reverse().map((c) => `
      <div class="cmt ${c.cls}">
        <span class="mn">${c.minute}'</span>
        <span>${c.text}</span>
      </div>`).join("");
    if (!cmt) cmt = `<div class="cmt"><span class="mn">0'</span><span>Apito inicial! A partida começa. 🏟️</span></div>`;

    let mv = UI.el("matchview");
    if (!mv) {
      mv = document.createElement("div");
      mv.id = "matchview";
      mv.className = "matchview";
      UI.el("app").querySelector(".phone").appendChild(mv);
    }
    mv.innerHTML = `
      <div class="mv-top">
        <div class="mv-score">
          <div class="mv-team"><div class="c">${UI.crestFor(home)}</div><div class="nm">${home}</div></div>
          <div class="mv-sc">${sc.homeGoals}</div>
          <div style="color:var(--muted-2);font-weight:800">:</div>
          <div class="mv-sc">${sc.awayGoals}</div>
          <div class="mv-team"><div class="c">${UI.crestFor(away)}</div><div class="nm">${away}</div></div>
        </div>
        <div class="mv-clock"><span class="mv-min">${a.minute}'</span> · <span class="mv-rating">⭐ NOTA ${rating}</span></div>
      </div>
      <div class="mv-body" id="mvBody"><div class="commentary">${cmt}</div></div>
      <div class="mv-action" id="mvAction"></div>`;
    const body = UI.el("mvBody");
    body.scrollTop = body.scrollHeight;
  },

  showChoice(event) {
    const act = UI.el("mvAction");
    const choices = event.choices.map((c, i) => `
      <button class="mv-choice" data-choice="${i}">
        <span class="ci">${c.ic}</span>
        <span>${c.label}<span class="csub">${c.sub}</span></span>
      </button>`).join("");
    act.innerHTML = `
      <div class="mv-prompt">${event.prompt}</div>
      <div class="mv-prompt-sub">${event.sub}</div>
      <div class="mv-choices">${choices}</div>`;
    act.querySelectorAll("[data-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        act.querySelectorAll("button").forEach((b) => (b.disabled = true));
        Match.resolve(event.choices[+btn.dataset.choice]);
      });
    });
  },

  showContinue() {
    const act = UI.el("mvAction");
    const done = Match.active.idx >= Match.active.eventQueue.length;
    act.innerHTML = `<button class="mv-continue" id="mvCont">${done ? "Apitar o Final ⏱" : "Continuar ›"}</button>`;
    UI.el("mvCont").addEventListener("click", () => Match.step());
  },

  renderResult(m) {
    const mv = UI.el("matchview");
    const outLabel = m.outcome === "win" ? "VITÓRIA" : m.outcome === "draw" ? "EMPATE" : "DERROTA";
    const outCls = m.outcome === "win" ? "win" : m.outcome === "draw" ? "draw" : "loss";
    const ratingColor = m.rating >= 8 ? "var(--teal)" : m.rating >= 6.5 ? "var(--gold)" : "var(--red)";

    mv.innerHTML = `
      <div class="mv-body" style="padding:0 20px 20px">
        <div class="result-hero">
          <div class="result-badge ${outCls}">${outLabel}</div>
          <div class="result-score">${m.myGoals} - ${m.oppGoals}</div>
          <div class="result-line">vs ${m.opp} · ${m.home ? "em casa" : "fora"}</div>
        </div>

        <div class="rating-big">
          <div class="rating-circle" style="border-color:${ratingColor}">
            <span class="rv" style="color:${ratingColor}">${m.rating}</span>
            <span class="rl">NOTA</span>
          </div>
          ${m.motm ? '<div class="chip gold" style="margin-top:12px">🏅 MELHOR EM CAMPO</div>' : ''}
        </div>

        <div class="stat-lines">
          <div class="stat-line"><span>⚽ Gols</span><b class="${m.goals ? "pos" : ""}">${m.goals}</b></div>
          <div class="stat-line"><span>🅰️ Assistências</span><b class="${m.assists ? "pos" : ""}">${m.assists}</b></div>
          <div class="stat-line"><span>💰 Premiação</span><b class="pos">+${UI.money(m.earn)}</b></div>
          <div class="stat-line"><span>⭐ Fama</span><b class="pos">+${m.fameGain.toFixed(1)}</b></div>
          <div class="stat-line"><span>💚 Moral</span><b class="${m.moralGain >= 0 ? "pos" : "neg"}">${m.moralGain >= 0 ? "+" : ""}${m.moralGain}</b></div>
          <div class="stat-line"><span>✨ XP</span><b class="pos">+${m.xpGain}</b></div>
          ${m.leveled ? '<div class="stat-line"><span>🎉 Subiu de nível!</span><b class="pos">NÍVEL ' + State.data.level + '</b></div>' : ''}
        </div>

        <button class="mv-continue" id="mvFinish" style="margin-top:22px">Continuar ›</button>
      </div>`;
    UI.el("mvFinish").addEventListener("click", () => {
      mv.remove();
      Match.exit();
    });
  },

  /* ============================================================
     Bind screen-specific events
     ============================================================ */
  bindScreen(name) {
    const menuBtn = UI.el("menuBtn");
    if (menuBtn) menuBtn.addEventListener("click", () => Game.openMenu());

    if (name === "partida") {
      const playBtn = UI.el("playBtn");
      if (playBtn) playBtn.addEventListener("click", () => Game.playMatch());
      const calLink = UI.el("calLink");
      if (calLink) calLink.addEventListener("click", () => this.render("calendar"));
      const ftl = UI.el("fullTableLink");
      if (ftl) ftl.addEventListener("click", () => this.render("clube"));
      const es = UI.el("endSeasonBtn");
      if (es) es.addEventListener("click", () => Game.endSeason());
    }

    if (name === "calendar") {
      UI.el("backPartida").addEventListener("click", () => this.render("partida"));
    }

    if (name === "treino") {
      document.querySelectorAll("[data-train]").forEach((b) =>
        b.addEventListener("click", () => Game.train(b.dataset.train)));
      const hard = UI.el("hardTrainBtn");
      if (hard) hard.addEventListener("click", () => Game.hardTrain());
    }

    if (name === "vida") {
      document.querySelectorAll("[data-act]").forEach((b) =>
        b.addEventListener("click", () => Game.doActivity(b.dataset.act)));
      document.querySelectorAll("[data-buy]").forEach((b) =>
        b.addEventListener("click", () => Game.buyItem(b.dataset.buy)));
    }

    if (name === "clube") {
      const tb = UI.el("transferBtn");
      if (tb) tb.addEventListener("click", () => Game.transfer());
    }
  },
};
