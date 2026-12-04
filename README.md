# Gatineos Attractor

**Jogue no navegador: <https://anabastos.me/Gatineos_Attractor_SPJAM_2016/>**

Jogo feito em **1 dia e meio na SPJAM 2016** — e a primeira vez que usei [phaser.io](http://phaser.io).
A ideia é simples: montar uma casa de gato atraente pra que os gatinhos venham.

![Screenshot do jogo](assets/images/screenshot.png)

## Como jogar

1. O gatinho aparece no meio da sala (a cada 15 segundos, e cada um com uma cor).
2. Ele abre um **balãozinho** pedindo alguma coisa.
3. **Arraste** o item certo pra cima dele: ração, aguinha, caixinha, almofadinha ou brinquedinho.
4. Enquanto você não acerta, ele perde vida — e some depois de três erros seguidos.
5. Os itens ficam espalhados pelo chão: arrastar de um lugar pro outro é parte do jogo.

O HUD no alto conta **Pontos de Atração**, **Gatineos** (quantos apareceram) e **Vidas**.

## O que ficou de fora

Joguei o que deu em 1 dia e meio. Não deu tempo de:

- [ ] game over de verdade
- [ ] spawn de gatinhos mais elaborado (o atual é um timer de 15s)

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
npm install
npm run dev    # webpack em watch
npm run deploy # bundle de produção
```

## Feito com

Phaser 2.6 + ES6 + webpack, com o esqueleto do
[PhaserES6Webpack](https://github.com/leandcabrera/phaser-es6-webpack) do Leandro Cabrera.
