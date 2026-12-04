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

// estilo de texto padrão (fonte pixelada com contorno pra ler em cima do cenário)
export const textStyle = (size, fill = '#ffffff', extra = {}) => Object.assign({
  font: size + 'px "Press Start 2P"',
  fill,
  align: 'center',
  stroke: '#3b2d4f',
  strokeThickness: Math.max(3, Math.round(size / 3))
}, extra)

// coraçãozinho pixelado gerado em código (usado na paciência e nos pontos)
const HEART = [
  '.XX.XX.',
  'XXXXXXX',
  'XXXXXXX',
  '.XXXXX.',
  '..XXX..',
  '...X...'
]

export const makeHeart = (game, color = '#ff6fa3', px = 2) => {
  const bmd = game.make.bitmapData(HEART[0].length * px, HEART.length * px)
  HEART.forEach((row, y) => {
    row.split('').forEach((c, x) => {
      if (c === 'X') bmd.rect(x * px, y * px, px, px, color)
    })
  })
  return bmd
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
