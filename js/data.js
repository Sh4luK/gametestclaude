/* ============================================================
   Rise a Pro — Game data
   Ligas, times, itens, textos de comentário
   ============================================================ */
const DATA = {
  // Divisions form a promotion ladder. Index 0 = start.
  divisions: [
    { id: "eq2", name: "EQUADOR - 2ª DIVISÃO", tier: 5, strength: 58, prize: 8000, salaryCap: 1200 },
    { id: "eq1", name: "EQUADOR - 1ª DIVISÃO", tier: 4, strength: 68, prize: 22000, salaryCap: 4500 },
    { id: "br",  name: "BRASILEIRÃO SÉRIE A",  tier: 3, strength: 76, prize: 60000, salaryCap: 14000 },
    { id: "pt",  name: "LIGA PORTUGAL",         tier: 2, strength: 82, prize: 140000, salaryCap: 40000 },
    { id: "ucl", name: "ELITE EUROPEIA",        tier: 1, strength: 89, prize: 400000, salaryCap: 120000 },
  ],

  // Pool of rival club codes per tier (short codes like the game)
  clubPool: {
    eq2: ["GYE","LDU","IND","MAN","AUC","MUS","CUE","ORE","VDJ"],
    eq1: ["EME","BAR","CAT","DEL","AUC","TEC","CUE","VDJ"],
    br:  ["FLA","PAL","COR","SAO","GRE","INT","VAS","BOT","VDJ"],
    pt:  ["POR","BEN","SPT","BRG","VIT","GUI","BOA","VDJ"],
    ucl: ["MCI","RMA","BAR","BAY","PSG","LIV","JUV","VDJ"],
  },

  crestEmoji: ["🛡️","⚽","🦁","🦅","🐂","⭐","🔱","🐉","🔥","🐺","🏆","⚓"],

  positions: {
    ATA: { label: "ATACANTE", key: ["shooting","pace","dribbling"] },
    MEI: { label: "MEIO-CAMPO", key: ["passing","dribbling","physical"] },
    ZAG: { label: "ZAGUEIRO", key: ["defending","physical","passing"] },
  },

  attributes: [
    { id: "pace",      name: "Ritmo",        ic: "💨" },
    { id: "shooting",  name: "Finalização",  ic: "🎯" },
    { id: "passing",   name: "Passe",        ic: "🔗" },
    { id: "dribbling", name: "Drible",       ic: "✨" },
    { id: "defending", name: "Defesa",       ic: "🛡️" },
    { id: "physical",  name: "Físico",       ic: "💪" },
  ],

  // Life / lifestyle items -> give fame and morale
  lifeItems: [
    { id: "phone",  ic: "📱", name: "Celular Novo",     desc: "+3 Moral",           price: 2000,   fame: 0.2, moral: 3 },
    { id: "watch",  ic: "⌚", name: "Relógio de Luxo",   desc: "+1.0 Fama",          price: 12000,  fame: 1.0, moral: 2 },
    { id: "car",    ic: "🚗", name: "Carro Esportivo",   desc: "+3.5 Fama",          price: 55000,  fame: 3.5, moral: 6 },
    { id: "house",  ic: "🏠", name: "Mansão",            desc: "+8 Fama · +10 Moral",price: 220000, fame: 8.0, moral: 10 },
    { id: "jet",    ic: "🛩️", name: "Jato Particular",   desc: "+18 Fama",           price: 900000, fame: 18,  moral: 12 },
  ],

  // Life activities -> restore energy/morale, cost money
  lifeActivities: [
    { id: "rest",   ic: "😴", name: "Descansar",        desc: "Recupera muita energia", energy: 45, moral: 2,  price: 0,    week: true },
    { id: "spa",    ic: "🧖", name: "Dia de Spa",       desc: "+30 Energia · +8 Moral", energy: 30, moral: 8,  price: 1500, week: false },
    { id: "party",  ic: "🎉", name: "Festa com Amigos", desc: "+15 Moral · -10 Energia",energy: -10, moral: 15, price: 3000, week: false },
    { id: "charity",ic: "❤️", name: "Ação Social",      desc: "+2 Fama · +6 Moral",     energy: 0,  moral: 6, fame: 2, price: 8000, week: false },
  ],

  // Match event templates (choice moments)
  events: [
    {
      zone: "attack", prompt: "Você recebe na entrada da área!", sub: "Últimos metros para o gol.",
      choices: [
        { ic: "🎯", label: "Finalizar de primeira", sub: "Alto risco, alta recompensa", type: "shoot", attr: "shooting", diff: 12, reward: "goal" },
        { ic: "✨", label: "Driblar o zagueiro",     sub: "Cria espaço para chutar",    type: "dribble", attr: "dribbling", diff: 8, reward: "chance" },
        { ic: "🔗", label: "Tocar para o companheiro",sub: "Jogada segura",             type: "pass", attr: "passing", diff: 4, reward: "assist" },
      ],
    },
    {
      zone: "midfield", prompt: "Bola no meio-campo, marcação em cima.", sub: "Como você constrói a jogada?",
      choices: [
        { ic: "🔗", label: "Lançamento em profundidade", sub: "Pode virar assistência", type: "pass", attr: "passing", diff: 10, reward: "assist" },
        { ic: "✨", label: "Conduzir driblando",          sub: "Avança pelo campo",       type: "dribble", attr: "dribbling", diff: 7, reward: "chance" },
        { ic: "💪", label: "Segurar e proteger a bola",   sub: "Mantém a posse",          type: "hold", attr: "physical", diff: 3, reward: "safe" },
      ],
    },
    {
      zone: "counter", prompt: "Contra-ataque relâmpago!", sub: "Você lidera o avanço.",
      choices: [
        { ic: "💨", label: "Disparar em velocidade",  sub: "Deixa a defesa para trás", type: "run", attr: "pace", diff: 9, reward: "chance" },
        { ic: "🎯", label: "Chutar de longe",         sub: "Surpreende o goleiro",     type: "shoot", attr: "shooting", diff: 14, reward: "goal" },
        { ic: "🔗", label: "Rolar para a chegada",     sub: "Assistência na medida",    type: "pass", attr: "passing", diff: 6, reward: "assist" },
      ],
    },
    {
      zone: "defense", prompt: "O adversário avança perigoso!", sub: "Você precisa recuar e defender.",
      choices: [
        { ic: "🛡️", label: "Carrinho firme",          sub: "Rouba a bola ou faz falta", type: "tackle", attr: "defending", diff: 10, reward: "steal" },
        { ic: "💨", label: "Marcar de perto",          sub: "Espera o erro dele",        type: "mark", attr: "pace", diff: 6, reward: "safe" },
        { ic: "💪", label: "Empurrar no corpo",        sub: "Física pura",               type: "shoulder", attr: "physical", diff: 8, reward: "steal" },
      ],
    },
    {
      zone: "setpiece", prompt: "Falta perigosa na entrada da área!", sub: "Você vai para a cobrança.",
      choices: [
        { ic: "🎯", label: "Bater no ângulo",         sub: "Golaço ou pra fora",       type: "shoot", attr: "shooting", diff: 16, reward: "goal" },
        { ic: "🔗", label: "Cruzar na área",          sub: "Busca o companheiro",      type: "pass", attr: "passing", diff: 8, reward: "assist" },
        { ic: "✨", label: "Ensaiada rápida",         sub: "Pega a defesa desprevenida",type: "dribble", attr: "dribbling", diff: 9, reward: "chance" },
      ],
    },
  ],

  // Commentary flavor
  commentary: {
    goal: [
      "GOOOL! Que finalização espetacular! O estádio explode! ⚽🔥",
      "É GOL! A bola morre no fundo das redes! Golaço!",
      "PERFEITO! Sem chance para o goleiro! GOOOL!",
    ],
    assist: [
      "Que passe genial! O companheiro só empurra pra rede — ASSISTÊNCIA!",
      "Assistência de primeira! A bola foi na medida certa!",
      "Passe cirúrgico! Mais uma assistência na conta!",
    ],
    chance: [
      "Grande jogada individual! Quase o gol!",
      "Levou perigo! O goleiro faz a defesa no susto.",
      "Boa jogada, mas a bola passa raspando a trave!",
    ],
    steal: [
      "Desarme perfeito! Corta o ataque adversário!",
      "Que roubada de bola! Recupera a posse com autoridade!",
      "Interceptação limpa! A torcida aplaude a marcação!",
    ],
    safe: [
      "Jogada bem construída, mantém o controle.",
      "Boa leitura de jogo, situação controlada.",
      "Inteligência tática, sem correr riscos.",
    ],
    fail: [
      "Perdeu a bola! O adversário recupera.",
      "Errou o passe... chance desperdiçada.",
      "Parou na defesa. Não deu dessa vez.",
      "Isolou! A torcida lamenta a chance perdida.",
    ],
    goalAgainst: [
      "O adversário marca! Gol contra o seu time.",
      "Falha na defesa e é gol do rival...",
      "Contra-ataque fatal, o adversário abre o placar.",
    ],
    neutral: [
      "Jogo truncado no meio-campo.",
      "As equipes estudam-se em campo.",
      "Posse de bola dividida neste momento.",
      "Ritmo forte, muita disputa física.",
    ],
  },

  firstNames: ["Fábio","Lucas","João","Rafael","Diego","Bruno","Carlos","Miguel","Thiago","Gabriel","Enzo","Léo","Pedro","Marcos"],
  lastNames: ["Santos","Silva","Oliveira","Souza","Pereira","Costa","Almeida","Rocha","Lima","Ferreira","Gomes","Ribeiro"],
};
