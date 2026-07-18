# ⚽ Rise a Pro — Clone Web

Um clone web completo e jogável de um simulador de carreira de jogador de futebol, inspirado no layout de jogos mobile do gênero. Você começa como um jovem promissor na 2ª divisão e constrói sua carreira: treina, disputa partidas interativas, sobe de divisão e vira uma estrela.

Feito 100% em **HTML, CSS e JavaScript puro** (sem frameworks, sem dependências) e roda direto no navegador. O progresso é salvo automaticamente no `localStorage`.

## 🎮 Como jogar

Abra o `index.html` num navegador (ou sirva a pasta com qualquer servidor estático):

```bash
python3 -m http.server 8000
# depois acesse http://localhost:8000
```

1. **Crie seu jogador** — escolha nome e posição (Atacante, Meio-campo ou Zagueiro).
2. **Jogue partidas** — na aba *Partida*, toque em **JOGAR**. As partidas são interativas: em momentos-chave você escolhe a ação (finalizar, driblar, passar, desarmar...). O sucesso depende dos seus atributos, moral e da força do adversário.
3. **Treine** — na aba *Treino*, gaste energia e dinheiro para evoluir atributos. Atributos-chave da sua posição (★) evoluem mais rápido.
4. **Gerencie sua vida** — na aba *Vida*, descanse para recuperar energia, faça atividades para ganhar moral e compre itens de luxo para aumentar sua fama.
5. **Suba na carreira** — na aba *Clube*, acompanhe a classificação, seu contrato e receba propostas de transferência. Termine no topo para conquistar o **acesso** à divisão superior.

## 📊 Mecânicas

- **Atributos** (0–99): Ritmo, Finalização, Passe, Drible, Defesa, Físico → definem o **Overall**.
- **Recursos**: Saldo ($), Energia ⚡, Moral 💚, Fama ⭐.
- **Partidas interativas** com comentários ao vivo, placar, e **nota de desempenho** (com destaque para Melhor em Campo).
- **Progressão**: XP e níveis, evolução de atributos, valor de mercado.
- **Temporadas e divisões**: 5 divisões, da 2ª do Equador à Elite Europeia, com sistema de acesso e transferências.
- **Classificação da liga** simulada com resultados dos outros clubes a cada rodada.

## 🗂 Estrutura

```
index.html          Estrutura da página e frame do "celular"
css/style.css       Todo o estilo (tema dark/teal, responsivo)
js/data.js          Dados: divisões, clubes, itens, eventos, comentários
js/state.js         Estado do jogo, save/load, valores derivados
js/ui.js            Helpers de UI (toast, modal, formatação)
js/match.js         Motor de simulação interativa das partidas
js/screens.js       Renderização de todas as telas
js/game.js          Controlador principal e fluxo do jogo
```

## ✨ Recursos

- 100% offline, sem back-end.
- Salvamento automático (localStorage).
- Interface responsiva estilo app mobile.
- Reiniciar carreira pelo menu (☰).

Feito para fins educacionais/demonstração. Todo o conteúdo (código, arte via emoji, textos) é original.
