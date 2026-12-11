// Pelagens de gato de verdade, pintadas em cima do sprite original (gatineo.png).
// O sprite é pixel art com "pixel de arte" de 4x4: branco (W) é o pelo, cinza (g)
// a sombra, preto (K) o contorno e rosa (p) a orelhinha. Aqui a gente troca as
// cores do pelo pixel a pixel, sem mexer no contorno, então fica tudo no mesmo
// grid e estilo da arte da jam.

const PX = 4
const FRAME_W = 22 // em pixels de arte (88px)
const FRAME_H = 20 // (80px)

// pixels de dentro da cabeça que são olho, boca e bigode (contorno "interno")
const EYES = ['4,6', '4,7', '9,6', '9,7']
const FACE_LINES = ['6,8', '5,9', '7,9', '11,8', '12,8', '11,10', '12,10']

const hex = n => '#' + ('000000' + n.toString(16)).slice(-6)

// regiões do gato (ele olha pra esquerda)
const isHead = (x, y) => y <= 11 && x <= 14
const isEars = (x, y) => y <= 2
const isMuzzle = (x, y) => y >= 8 && y <= 11 && x <= 12
const isChest = (x, y) => y >= 12 && y <= 15 && x <= 8
const isLegs = (x, y) => y >= 15
const isTail = (x, y) => x >= 16 && y <= 12
const isBody = (x, y) => y >= 12

const PRETO = [0x3d3741, 0x2b262e]
const LARANJA = [0xf2a24a, 0xd8862f]
const BRANCO = [0xffffff, 0xd7d0d0]

// cada pelagem diz: cor de cada pixel de pelo (base/sombra), olho e rostinho
export const COATS = {
  branco: {
    nome: 'branco',
    fur: (x, y, shade) => BRANCO[shade]
  },
  preto: {
    nome: 'pretinho',
    fur: (x, y, shade) => PRETO[shade],
    eye: 0xd8e04a,
    face: 0x8a8090
  },
  laranja: {
    nome: 'laranja',
    fur: (x, y, shade) => {
      if (rajado(x, y)) return 0xc4641c
      if (isMuzzle(x, y) || isChest(x, y)) return shade ? 0xe8b77a : 0xfbd3a0
      return LARANJA[shade]
    }
  },
  cinza: {
    nome: 'cinza rajado',
    fur: (x, y, shade) => {
      if (rajado(x, y)) return 0x5e585c
      return shade ? 0x8c868a : 0xa9a4a8
    }
  },
  frajola: {
    nome: 'frajola',
    fur: (x, y, shade) => {
      const branco = isMuzzle(x, y) || isChest(x, y) || y >= 17 || (x >= 20 && y >= 11 && y <= 12)
      return branco ? BRANCO[shade] : PRETO[shade]
    },
    eye: 0xd8e04a
  },
  siames: {
    nome: 'siamês',
    fur: (x, y, shade) => {
      const ponta = isEars(x, y) || (isHead(x, y) && y >= 6 && y <= 10 && x >= 2 && x <= 11) ||
        isLegs(x, y) || isTail(x, y)
      if (ponta) return shade ? 0x47332a : 0x5b4236
      return shade ? 0xdccbb0 : 0xf4e9d4
    },
    ear: 0x5b4236,
    eye: 0x6fb7f0,
    face: 0xb9a690
  },
  calico: {
    nome: 'tricolor',
    fur: (x, y, shade) => {
      if ((isHead(x, y) && y <= 5 && x <= 7) || (isBody(x, y) && x >= 9 && x <= 13 && y <= 15)) return LARANJA[shade]
      if ((isHead(x, y) && y <= 5 && x >= 10) || (isBody(x, y) && x >= 15 && y <= 14) || isTail(x, y)) return PRETO[shade]
      return BRANCO[shade]
    }
  }
}

// listras: na testa (o "M" do rajado), no lombo e anéis no rabo
function rajado (x, y) {
  if (y >= 3 && y <= 4 && (x === 6 || x === 8 || x === 10)) return true
  if (y >= 12 && y <= 14 && x >= 9 && x <= 19 && x % 3 === 0) return true
  if (isTail(x, y) && y % 2 === 0) return true
  return false
}

export const COAT_KEYS = Object.keys(COATS)
export const coatKey = k => 'gatineo-' + k

// Gera um spritesheet por pelagem a partir do 'gatineo' já carregado.
// Chamar uma vez depois do load (no Splash.create).
export function makeCoats (game) {
  const src = game.cache.getImage('gatineo')
  COAT_KEYS.forEach(k => {
    const coat = COATS[k]
    const canvas = document.createElement('canvas')
    canvas.width = src.width
    canvas.height = src.height
    const ctx = canvas.getContext('2d')
    ctx.drawImage(src, 0, 0)
    const data = ctx.getImageData(0, 0, src.width, src.height).data
    const frames = Math.round(src.height / (FRAME_H * PX))

    for (let f = 0; f < frames; f++) {
      for (let y = 0; y < FRAME_H; y++) {
        for (let x = 0; x < FRAME_W; x++) {
          const px = x * PX
          const py = f * FRAME_H * PX + y * PX
          const i = (py * src.width + px) * 4
          if (data[i + 3] === 0) continue
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const id = x + ',' + y
          let color = null
          if (r === 255 && g === 255 && b === 255) color = coat.fur(x, y, 0)
          else if (r === 0xd7 && g === 0xd0 && b === 0xd0) color = coat.fur(x, y, 1)
          else if (r === 0xfe && g === 0xb5 && b === 0xfa) color = coat.ear !== undefined ? coat.ear : null
          else if (r === 0 && g === 0 && b === 0) {
            if (EYES.indexOf(id) >= 0 && coat.eye !== undefined) color = needsLight(coat, x, y) ? coat.eye : null
            else if (FACE_LINES.indexOf(id) >= 0 && coat.face !== undefined) color = needsLight(coat, x, y) ? coat.face : null
          }
          if (color !== null) {
            ctx.fillStyle = hex(color)
            ctx.fillRect(px, py, PX, PX)
          }
        }
      }
    }
    game.cache.addSpriteSheet(coatKey(k), null, canvas, FRAME_W * PX, FRAME_H * PX, frames)
  })
}

// olho/boca só ganham cor clara quando o pelo em volta é escuro
function needsLight (coat, x, y) {
  const c = coat.fur(x, y, 0)
  const lum = ((c >> 16) & 255) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11
  return lum < 120
}
