import Phaser from 'phaser'
import { textStyle, rand, icons, PAL, PALN } from '../utils'

// Cada necessidade tem o mesmo índice do frame do balãozinho e do item na sala
export const NEEDS = [
  { item: 'racao', nome: 'ração', fazendo: 'nham nham!' },
  { item: 'aguinha', nome: 'aguinha', fazendo: 'glub glub!' },
  { item: 'caixinha', nome: 'caixinha', fazendo: 'ufa, que alívio' },
  { item: 'almofadinha', nome: 'almofadinha', fazendo: 'zzz...' },
  { item: 'brinquedinho', nome: 'brinquedinho', fazendo: 'brincando!' }
]

export const FLOOR = { left: 60, right: 740, top: 260, bottom: 560 }

const MAX_LIFE = 3
const PATIENCE_TICK = 5000 // a cada 5s pedindo sem ser atendido, perde 1 coração
const BUSY_TIME = 4000 // quanto tempo ele fica comendo/dormindo/etc

export default class Gatineo extends Phaser.Sprite {
  constructor ({ game, x, y, asset, tint, ui, hearts, onHappy, onLeave }) {
    super(game, x, y, asset)

    this.anchor.setTo(0.5, 0.9) // ancorado nos pés
    this.tint = tint
    this.baseTint = tint
    this.animations.add('walk', [0, 1], 4, true)

    this.mood = 'idle' // idle | needs | busy | leaving
    this.status = -1
    this.life = MAX_LIFE
    this.onHappy = onHappy
    this.onLeave = onLeave
    this.heartBmd = hearts

    // --- UI do gatinho (fica num grupo por cima de tudo) ---
    this.balao = game.add.sprite(0, 0, 'balaozinho', 0, ui)
    this.balao.anchor.setTo(0.5, 1)
    this.balao.visible = false

    this.pips = []
    for (let i = 0; i < MAX_LIFE; i++) {
      const p = game.add.sprite(0, 0, hearts, null, ui)
      p.anchor.setTo(0.5)
      p.visible = false
      this.pips.push(p)
    }

    this.label = game.add.text(0, 0, '', textStyle(16), ui)
    this.label.anchor.setTo(0.5, 1)
    this.label.visible = false

    this.bar = game.add.graphics(0, 0, ui)

    // --- arrastar ---
    this.inputEnabled = true
    this.input.useHandCursor = true
    this.input.enableDrag()
    this.events.onDragStart.add(() => {
      this.dragging = true
      this.stopWalking()
    })
    this.events.onDragStop.add(() => {
      this.dragging = false
      this.clampToFloor()
      if (this.onDropped) this.onDropped(this)
    })

    // --- timers ---
    this.timer = game.time.create(false)
    this.timer.loop(PATIENCE_TICK, this.patienceTick, this)
    this.timer.loop(3500, () => { if (Math.random() < 0.6) this.wander() }, this)
    this.timer.start()

    // entra com um "pop" e um miau
    this.scale.setTo(0)
    game.add.tween(this.scale).to({ x: 1, y: 1 }, 400, Phaser.Easing.Back.Out, true)
    this.say('miau!', 1200)
    this.scheduleNeed(rand(1500, 3000))
  }

  scheduleNeed (delay) {
    this.timer.add(delay, this.askSomething, this)
  }

  askSomething () {
    if (this.mood !== 'idle') return
    this.mood = 'needs'
    this.status = Math.floor(Math.random() * NEEDS.length)
    this.life = MAX_LIFE
    this.balao.frame = this.status
    this.balao.visible = true
    this.balao.scale.setTo(0)
    this.game.add.tween(this.balao.scale).to({ x: 1, y: 1 }, 300, Phaser.Easing.Back.Out, true)
    this.drawPips()
  }

  patienceTick () {
    if (this.mood !== 'needs') return
    this.life -= 1
    this.drawPips()
    if (this.life <= 0) { this.leave(); return }
    // pisca vermelho rapidinho pra mostrar que perdeu paciência
    this.tint = 0xff8080
    this.timer.add(200, () => { if (this.mood === 'needs' && this.life > 1) this.tint = this.baseTint })
    if (this.life === 1) this.say('tô bravo!', 1500, PAL.red)
  }

  drawPips () {
    const ic = icons(this.game)
    this.pips.forEach((p, i) => {
      p.visible = this.mood === 'needs'
      const tex = i < this.life ? ic.heart : ic.heartEmpty
      if (p.key !== tex) p.loadTexture(tex)
    })
  }

  // acertou o item!
  satisfy (item) {
    const need = NEEDS[this.status]
    const sleeping = this.status === 3
    this.mood = 'busy'
    this.status = -1
    this.stopWalking()
    this.input.draggable = false
    this.balao.visible = false
    this.drawPips()

    // vai pra cima do item
    this.x = item.x + item.width / 2
    this.y = item.y + item.height * 0.75
    this.scale.x = 1

    this.busyStart = this.game.time.now
    this.say(need.fazendo, BUSY_TIME)
    if (this.onHappy) this.onHappy(this)

    if (sleeping) {
      // dormindo: deitadinho, escurece um pouco e solta "z"s
      this.scale.y = 0.85
      this.tint = Phaser.Color.interpolateColor(this.baseTint, 0x6a5a9a, 100, 35)
      this.zLoop = this.timer.loop(700, this.floatZ, this)
      this.floatZ()
    } else {
      // comendo/bebendo/brincando: balança
      this.busyTween = this.game.add.tween(this).to({ y: this.y - 6 }, 250, Phaser.Easing.Sinusoidal.InOut, true, 0, -1, true)
      this.animations.play('walk')
    }

    this.timer.add(BUSY_TIME, this.finishBusy, this)
  }

  finishBusy () {
    if (this.zLoop) { this.timer.remove(this.zLoop); this.zLoop = null }
    if (this.busyTween) { this.busyTween.stop(); this.busyTween = null }
    this.animations.stop('walk')
    this.frame = 0
    this.scale.y = 1
    this.tint = this.baseTint
    this.bar.clear()
    this.mood = 'idle'
    this.input.draggable = true
    this.say('prontinho!', 900, PAL.green)
    this.wander()
    this.scheduleNeed(rand(6000, 10000))
  }

  // item errado
  complain () {
    if (this.mood !== 'needs') return
    this.say('não é isso!', 1000, PAL.yellow)
  }

  // demorou demais no vermelho: some (a casa perde 1 vida e 1 gatineo)
  leave () {
    this.mood = 'leaving'
    this.stopWalking()
    this.inputEnabled = false
    this.balao.visible = false
    this.drawPips()
    this.tint = 0xff3b3b
    this.say('hmpf!', 1500, PAL.red)
    const t = this.game.add.tween(this.scale).to({ x: 0, y: 0 }, 700, Phaser.Easing.Back.In, true, 500)
    this.game.add.tween(this).to({ alpha: 0 }, 700, Phaser.Easing.Linear.None, true, 500)
    t.onComplete.addOnce(() => {
      if (this.onLeave) this.onLeave(this)
      this.destroy()
    })
  }

  wander () {
    if (this.dragging || this.mood === 'busy' || this.mood === 'leaving') return
    const tx = Phaser.Math.clamp(this.x + rand(-160, 160), FLOOR.left, FLOOR.right)
    const ty = Phaser.Math.clamp(this.y + rand(-90, 90), FLOOR.top, FLOOR.bottom)
    this.scale.x = tx > this.x ? -1 : 1 // o sprite olha pra esquerda
    this.stopWalking()
    this.animations.play('walk')
    const dist = Phaser.Math.distance(this.x, this.y, tx, ty)
    this.walkTween = this.game.add.tween(this).to({ x: tx, y: ty }, dist * 18 + 300, Phaser.Easing.Linear.None, true)
    this.walkTween.onComplete.addOnce(() => {
      this.animations.stop('walk')
      this.frame = 0
    })
  }

  stopWalking () {
    if (this.walkTween) { this.walkTween.stop(); this.walkTween = null }
    if (this.mood !== 'busy') {
      this.animations.stop('walk')
      this.frame = 0
    }
  }

  clampToFloor () {
    this.x = Phaser.Math.clamp(this.x, FLOOR.left, FLOOR.right)
    this.y = Phaser.Math.clamp(this.y, FLOOR.top, FLOOR.bottom)
  }

  say (text, ms, color = PAL.white) {
    this.label.setText(text)
    this.label.fill = color
    this.label.visible = true
    if (this.sayTimer) this.timer.remove(this.sayTimer)
    this.sayTimer = this.timer.add(ms, () => { this.label.visible = false; this.sayTimer = null })
  }

  floatZ () {
    const z = this.game.add.text(this.x + 20 + rand(-6, 6), this.y - 60, 'z', textStyle(16, PAL.plaqueLight), this.label.parent)
    z.anchor.setTo(0.5)
    const t = this.game.add.tween(z).to({ y: z.y - 40, x: z.x + 15, alpha: 0 }, 1400, Phaser.Easing.Linear.None, true)
    t.onComplete.addOnce(() => z.destroy())
  }

  update () {
    if (!this.alive) return
    const top = this.y - 72
    this.balao.x = this.x + 30
    this.balao.y = top + 6
    // com 1 coração só: gatinho e balão piscam vermelho (vai sumir se não for atendido!)
    if (this.mood === 'needs' && this.life === 1) {
      const on = this.game.time.now % 400 < 200
      this.tint = on ? 0xff3b3b : this.baseTint
      this.balao.tint = on ? 0xff9a9a : 0xffffff
    } else {
      this.balao.tint = 0xffffff
    }

    this.label.x = this.x
    this.label.y = this.balao.visible ? top - 46 : top - 4

    this.pips.forEach((p, i) => {
      p.x = this.x + (i - 1) * 32
      p.y = this.y + 20
    })

    this.bar.clear()
    if (this.mood === 'busy') {
      const pct = Math.min(1, (this.game.time.now - this.busyStart) / BUSY_TIME)
      // barrinha em pixel art: contorno preto, enche de 4 em 4px
      const bx = Math.round(this.x / 4) * 4 - 32
      const by = Math.round(this.y / 4) * 4 + 12
      this.bar.beginFill(PALN.ink)
      this.bar.drawRect(bx, by, 64, 16)
      this.bar.beginFill(PALN.white)
      this.bar.drawRect(bx + 4, by + 4, 56, 8)
      const fill = Math.floor(56 * pct / 4) * 4
      if (fill > 0) {
        this.bar.beginFill(PALN.green)
        this.bar.drawRect(bx + 4, by + 4, fill, 8)
      }
      this.bar.endFill()
    }
  }

  destroy () {
    if (this.timer) { this.timer.destroy(); this.timer = null }
    ;[this.balao, this.label, this.bar].concat(this.pips || []).forEach(o => { if (o && o.game) o.destroy() })
    super.destroy()
  }
}
