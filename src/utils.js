export const centerGameObjects = (objects) => {
  objects.forEach(function (object) {
    object.anchor.setTo(0.5)
  })
}

export const setResponsiveWidth = (sprite, percent, parent) => {
  let percentWidth = (sprite.texture.width - (parent.width / (100 / percent))) * 100 / sprite.texture.width
  sprite.width = parent.width / (100 / percent)
  sprite.height = sprite.texture.height - (sprite.texture.height * percentWidth / 100)
}

// ---------------------------------------------------------------------------
// Regras visuais (as mesmas da arte original da jam):
//  - tudo no grid de "pixel de arte" de 4x4
//  - contorno preto
//  - cores tiradas do cenário e dos sprites
// ---------------------------------------------------------------------------

export const PX = 4

export const PAL = {
  ink: '#000000',
  white: '#ffffff',
  plaque: '#aca6f5', // plaquinha do título
  plaqueLight: '#c4c0f8',
  plaqueBorder: '#3f34bb',
  pink: '#ff6fa3',
  pinkLight: '#feb5fa', // orelhinha do gato
  lilac: '#b57ad5', // sombra do chão
  green: '#aed57a', // folhas da árvore
  cta: '#fefc00', // chamadas tipo "clique pra..." (amarelo da ração)
  yellow: '#fefc00', // ração
  red: '#ff3b3b'
}

const num = c => parseInt(c.slice(1), 16)
export const PALN = Object.keys(PAL).reduce((o, k) => { o[k] = num(PAL[k]); return o }, {})

// A Press Start 2P é desenhada num grid de 8px: só fica nítida em múltiplos de 8.
// 32px = pixel de 4, igual à arte. 16px pro texto normal, 8px pro miudinho.
const FONT_SIZES = [8, 16, 24, 32]
const snapSize = s => FONT_SIZES.reduce((a, b) => Math.abs(b - s) < Math.abs(a - s) ? b : a)

// estilo de texto padrão: fonte pixelada com contorno preto, como os sprites
export const textStyle = (size, fill = PAL.white, extra = {}) => {
  const s = snapSize(size)
  return Object.assign({
    font: s + 'px "Press Start 2P"',
    fill,
    align: 'center',
    stroke: PAL.ink,
    strokeThickness: Math.max(2, s / 4)
  }, extra)
}

// ---------------------------------------------------------------------------
// Ícones em pixel art, desenhados no mesmo grid de 4px
// K = contorno, P = cor principal, W = brilho/branco
// ---------------------------------------------------------------------------

const ICONS = {
  heart: [
    '.KK.KK.',
    'KPPKPPK',
    'KPWPPPK',
    '.KPPPK.',
    '..KPK..',
    '...K...'
  ],
  cat: [
    'K......K',
    'KK....KK',
    'KWKKKKWK',
    'KWWWWWWK',
    'KWKWWKWK',
    'KWWPPWWK',
    '.KKKKKK.'
  ],
  arrow: [
    'KKKKK',
    'KWWWK',
    '.KWK.',
    '..K..'
  ],
  note: [
    '..KKK',
    '..KWK',
    '..K.K',
    'KKK..',
    'KWK..',
    'KKK..'
  ]
}

export const pixelIcon = (game, rows, colors, px = PX) => {
  const bmd = game.make.bitmapData(rows[0].length * px, rows.length * px)
  rows.forEach((row, y) => {
    row.split('').forEach((c, x) => {
      if (colors[c]) bmd.rect(x * px, y * px, px, px, colors[c])
    })
  })
  return bmd
}

// Cria todos os ícones uma vez só e guarda no game (game.icons.heart etc.)
export const icons = (game) => {
  if (game.icons) return game.icons
  const K = PAL.ink
  game.icons = {
    heart: pixelIcon(game, ICONS.heart, { K, P: PAL.pink, W: PAL.white }),
    heartEmpty: pixelIcon(game, ICONS.heart, { K, P: PAL.lilac, W: PAL.lilac }),
    cat: pixelIcon(game, ICONS.cat, { K, W: PAL.white, P: PAL.pinkLight }),
    catEmpty: pixelIcon(game, ICONS.cat, { K: PAL.plaqueBorder, W: PAL.plaque, P: PAL.plaque }),
    arrow: pixelIcon(game, ICONS.arrow, { K, W: PAL.pinkLight }),
    note: pixelIcon(game, ICONS.note, { K, W: PAL.pinkLight })
  }
  return game.icons
}

// compatibilidade com o código antigo
export const makeHeart = (game) => icons(game).heart

// ---------------------------------------------------------------------------
// Plaquinha: o mesmo estilo da placa "Gatineos Attractor" na parede
// (lilás, borda xadrez azul e uns pontinhos claros). Usada no HUD e nos painéis.
// ---------------------------------------------------------------------------

const snap = n => Math.round(n / PX) * PX

export const plaque = (game, x, y, w, h, group) => {
  w = snap(w)
  h = snap(h)
  const key = 'plaque-' + w + 'x' + h
  let bmd = game.cache.checkBitmapDataKey(key) ? game.cache.getBitmapData(key) : null
  if (!bmd) {
    bmd = game.make.bitmapData(w, h)
    bmd.rect(0, 0, w, h, PAL.plaque)
    const cols = w / PX
    const rows = h / PX
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        // borda xadrez de 2 pixels de arte, como a da placa original
        const edge = i < 2 || j < 2 || i >= cols - 2 || j >= rows - 2
        if (edge && (i + j) % 2 === 0) bmd.rect(i * PX, j * PX, PX, PX, PAL.plaqueBorder)
      }
    }
    // pontinhos claros (sempre os mesmos pra mesma plaquinha)
    let seed = w * 31 + h
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 }
    for (let n = 0; n < Math.floor(w * h / 1400); n++) {
      const i = 2 + Math.floor(rnd() * (cols - 4))
      const j = 2 + Math.floor(rnd() * (rows - 4))
      bmd.rect(i * PX, j * PX, PX, PX, PAL.plaqueLight)
    }
    game.cache.addBitmapData(key, bmd)
  }
  return game.add.sprite(snap(x), snap(y), bmd, null, group)
}

export const rand = (min, max) => min + Math.random() * (max - min)

// Liga a musiquinha. Tem que ser chamado num clique: navegador bloqueia som sem interação.
export const startMusic = (game) => {
  const ctx = game.sound.context
  if (ctx && ctx.state === 'suspended' && ctx.resume) ctx.resume()
  if (game.sound.touchLocked && game.sound.unlock) game.sound.unlock()
  if (!game.music) game.music = game.add.audio('som', 0.6, true)
  if (!game.music.isPlaying) game.music.play()
  game.sound.mute = false
}

// A música está tocando de verdade? (se o navegador bloqueou, o contexto fica "suspended")
export const musicBlocked = (game) => {
  const ctx = game.sound.context
  if (game.music && game.music.pendingPlayback && !(ctx && ctx.state === 'suspended')) return false
  return !game.music || !game.music.isPlaying || (ctx && ctx.state === 'suspended')
}
