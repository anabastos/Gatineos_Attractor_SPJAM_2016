/* globals __DEV__ */
import Phaser from 'phaser'
import Gatineo, { NEEDS } from '../sprites/Gatineo'
import { textStyle, icons, plaque, rand, startMusic, musicBlocked, PAL } from '../utils'
import { COAT_KEYS, coatKey } from '../coats'

const CASA_VIDAS = 3 // quantos gatinhos bravos até o fim de jogo
const MAX_GATOS = 6

export default class extends Phaser.State {
  create () {
    this.counterLife = CASA_VIDAS
    this.countergatineos = 0
    this.counterPontos = 0
    this.totalGatineos = 0
    this.cats = []

    this.add.sprite(0, 0, 'background')

    this.floor = this.add.group()
    this.catGroup = this.add.group()
    this.ui = this.add.group()

    this.icons = icons(this.game)
    this.hearts = this.icons.heart

    // os itens: índice igual ao de NEEDS / frames do balãozinho
    const pos = {
      racao: [20, 490],
      aguinha: [140, 555],
      caixinha: [260, 205],
      almofadinha: [420, 530],
      brinquedinho: [660, 480]
    }
    this.items = NEEDS.map(n => this.add.sprite(pos[n.item][0], pos[n.item][1], n.item, 0, this.floor))
    const brinquedo = this.items[4]
    brinquedo.animations.add('bounce')
    brinquedo.animations.play('bounce', 2, true)

    // HUD numa plaquinha igual à do título, logo embaixo dela:
    // coração + pontos, e uma carinha de gato por vida da casa
    this.hud = this.add.group()
    plaque(this.game, 144, 104, 200, 72, this.hud)
    this.add.sprite(160, 116, this.icons.heart, null, this.hud)
    this.score = this.add.text(200, 120, '0', textStyle(16), this.hud)
    this.lifeIcons = []
    for (let i = 0; i < CASA_VIDAS; i++) {
      this.lifeIcons.push(this.add.sprite(160 + i * 40, 140, this.icons.cat, null, this.hud))
    }

    // botão de som (ou tecla M)
    this.somBtn = this.add.text(788, 12, '', textStyle(8), this.ui)
    this.somBtn.anchor.setTo(1, 0)
    this.somBtn.inputEnabled = true
    this.somBtn.input.useHandCursor = true
    this.somBtn.events.onInputDown.add(this.toggleSom, this)
    this.input.keyboard.addKey(Phaser.Keyboard.M).onDown.add(this.toggleSom, this)
    this.updateSomBtn()

    // primeiro gatinho logo de cara, depois um novo a cada 12s
    this.time.events.add(600, this.novoGatineo, this)
    this.time.events.loop(12000, this.novoGatineo, this)
  }

  novoGatineo () {
    if (this.cats.length >= MAX_GATOS) return
    this.countergatineos += 1
    this.totalGatineos += 1
    const cat = new Gatineo({
      game: this.game,
      x: rand(220, 580),
      y: rand(320, 440),
      asset: coatKey(Phaser.ArrayUtils.getRandomItem(COAT_KEYS)),
      tint: 0xffffff,
      ui: this.ui,
      hearts: this.hearts,
      onHappy: c => this.pontua(c),
      onLeave: c => this.foiEmbora(c)
    })
    cat.onDropped = c => this.checkCat(c, true)
    this.catGroup.add(cat)
    this.cats.push(cat)
  }

  toggleSom () {
    // se o navegador bloqueou a música, o clique serve pra liberar e tocar
    if (musicBlocked(this.game)) startMusic(this.game)
    else this.sound.mute = !this.sound.mute
    this.updateSomBtn()
  }

  updateSomBtn () {
    const bloqueada = musicBlocked(this.game)
    const txt = bloqueada ? 'clique pra tocar música' : (this.sound.mute ? 'som: off (M)' : 'som: on (M)')
    if (this.somBtn.text !== txt) {
      this.somBtn.setText(txt)
      this.somBtn.fill = bloqueada ? PAL.yellow : PAL.white
    }
  }

  checkCat (cat, fromDrop) {
    if (cat.mood !== 'needs') return
    const cb = cat.getBounds()
    // pega só a parte de baixo do gato (as patinhas) pra ficar mais justo
    const feet = new Phaser.Rectangle(cb.x + 10, cb.y + cb.height * 0.5, cb.width - 20, cb.height * 0.5)
    let wrong = false
    for (let i = 0; i < this.items.length; i++) {
      if (Phaser.Rectangle.intersects(feet, this.items[i].getBounds())) {
        if (cat.status === i) { cat.satisfy(this.items[i]); return }
        wrong = true
      }
    }
    if (wrong && fromDrop) cat.complain()
  }

  pontua (cat) {
    this.counterPontos += 20
    const t = this.add.text(cat.x - 12, cat.y - 90, '+20', textStyle(16, PAL.pinkLight), this.ui)
    t.anchor.setTo(0.5)
    const h = this.add.sprite(cat.x + 44, cat.y - 92, this.hearts, null, this.ui)
    h.anchor.setTo(0.5)
    ;[t, h].forEach(o => {
      this.add.tween(o).to({ y: o.y - 50, alpha: 0 }, 1200, Phaser.Easing.Quadratic.Out, true)
        .onComplete.addOnce(() => o.destroy())
    })
  }

  foiEmbora (cat) {
    this.cats = this.cats.filter(c => c !== cat)
    this.counterLife -= 1
    this.countergatineos = Math.max(0, this.countergatineos - 1)
    this.camera.shake(0.008, 250)
    this.camera.flash(0xff3b3b, 250)
    if (this.counterLife <= 0) {
      this.time.events.add(800, () => {
        this.state.start('GameOver', true, false, this.counterPontos, this.totalGatineos)
      })
    }
  }

  update () {
    this.updateSomBtn()
    // gatinho andando sozinho também conta se esbarrar no item certo
    this.cats.forEach(c => { if (!c.dragging) this.checkCat(c, false) })
    this.catGroup.sort('y', Phaser.Group.SORT_ASCENDING)

    const pts = String(this.counterPontos)
    if (this.score.text !== pts) this.score.setText(pts)
    this.lifeIcons.forEach((ic, i) => {
      const tex = i < this.counterLife ? this.icons.cat : this.icons.catEmpty
      if (ic.key !== tex) ic.loadTexture(tex)
    })
  }

  render () {
    if (__DEV__) {
      // this.game.debug.spriteInfo(this.gatineo, 32, 32)
    }
  }
}
