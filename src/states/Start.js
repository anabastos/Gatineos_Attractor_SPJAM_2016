import Phaser from 'phaser'
import { textStyle, makeHeart, rand, startMusic } from '../utils'

// Tela de Game Start: título + "clique pra começar" -> instruções
export default class extends Phaser.State {
  create () {
    this.add.sprite(0, 0, 'background')

    const shade = this.add.graphics(0, 0)
    shade.beginFill(0x3b2d4f, 0.55)
    shade.drawRect(0, 0, 800, 600)
    shade.endFill()

    // gatinho de enfeite andando de um lado pro outro
    const cat = this.add.sprite(-60, 470, 'gatineo')
    cat.anchor.setTo(0.5, 0.9)
    cat.scale.setTo(-1.5, 1.5)
    cat.tint = 0xffd9a8
    cat.animations.add('walk', [0, 1], 4, true).play()
    const ida = this.add.tween(cat).to({ x: 860 }, 7000, Phaser.Easing.Linear.None, true, 0, -1, true)
    ida.onLoop.add(() => { cat.scale.x *= -1 })

    const title = this.add.text(400, 200, 'Gatineos\nAttractor', textStyle(42, '#ffd1e3', { strokeThickness: 10 }))
    title.anchor.setTo(0.5)
    title.lineSpacing = 10
    this.add.tween(title).to({ y: 190 }, 1200, Phaser.Easing.Sinusoidal.InOut, true, 0, -1, true)

    const sub = this.add.text(400, 310, 'SPJAM 2016', textStyle(10, '#ffffff'))
    sub.anchor.setTo(0.5)

    // coraçõezinhos subindo
    const heart = makeHeart(this.game)
    this.time.events.loop(500, () => {
      const h = this.add.sprite(rand(60, 740), 620, heart)
      h.alpha = 0.8
      this.add.tween(h).to({ y: rand(300, 450), alpha: 0 }, rand(2500, 4000), Phaser.Easing.Linear.None, true)
        .onComplete.addOnce(() => h.destroy())
    })

    const nota = this.add.text(400, 440, '♪ com musiquinha ♪', textStyle(9, '#ffd1e3', { font: '9px "Press Start 2P", sans-serif' }))
    nota.anchor.setTo(0.5)

    const go = this.add.text(400, 390, 'clique pra começar', textStyle(16, '#7bd389'))
    go.anchor.setTo(0.5)
    this.add.tween(go).to({ alpha: 0.3 }, 600, Phaser.Easing.Sinusoidal.InOut, true, 0, -1, true)

    this.input.onDown.addOnce(() => {
      // o navegador só deixa tocar som depois de um clique, então a música começa aqui
      startMusic(this.game)
      this.state.start('Instructions')
    })
  }
}
