# Gatineos Attractor

**Jogue no navegador: <https://anabastos.me/Gatineos_Attractor_SPJAM_2016/>**

Jogo feito em **1 dia e meio na SPJAM 2016** — e a primeira vez que usei [phaser.io](http://phaser.io).
A ideia é simples: montar uma casa de gato atraente pra que os gatinhos venham.

![Screenshot do jogo](assets/images/screenshot.png)

## Como jogar

1. Clique em **começar** (é aí que a musiquinha liga) e depois em **jogar** na tela de instruções.
2. Os gatinhos vão chegando na sala, cada um de uma cor.
3. Quando um gatinho mostra um **balãozinho**, é uma necessidade dele.
4. **Arraste o gatinho** até o item certo: ração, aguinha, caixinha, almofadinha ou brinquedinho.
5. Acertou: ele fica um tempinho comendo/dormindo/brincando (barrinha verde) e você ganha +20.
6. Demorou: ele perde corações. No último, fica **vermelho piscando** — se ainda assim demorar,
   ele some e a casa perde **1 vida** e **1 gatineo**. Sem vidas, fim de jogo.

O HUD no alto conta **Pontos de Atração**, **Gatineos** (na casa) e **Vidas**.
Tecla **M** (ou o botão no canto) liga/desliga o som.

## Rodar local

O build já está commitado em `dist/bundle.js`, então é só servir a raiz do repo:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## Estrutura

| caminho | o que é |
|---|---|
| `src/` | o jogo: `states/` (Boot, Splash, Game), `sprites/Gatineo.js`, `utils.js` |
| `assets/` | sprites, sons e o fundo |
| `dist/bundle.js` | bundle gerado (é o que a página carrega) |
| `webpack.config.js` / `webpack.production.config.js` | build de dev e de produção |
| `node_modules/` | commitado junto (2016 era assim 😅) |

Se quiser mexer no código:

```bash
npm install    # (node_modules já vem commitado)
npm run dev    # webpack em watch, gera dist/bundle.js
npm run deploy # bundle de produção
```

## Feito com

Phaser 2.6 + ES6 + webpack, com o esqueleto do
[PhaserES6Webpack](https://github.com/leandcabrera/phaser-es6-webpack) do Leandro Cabrera.
