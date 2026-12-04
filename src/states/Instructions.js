import Phaser from 'phaser'
import { NEEDS } from '../sprites/Gatineo'
import { textStyle, makeHeart } from '../utils'

// Tela de instruções: aparece depois do Start, clique pra jogar
export default class extends Phaser.State {
  create () {
    this.add.sprite(0, 0, 'background')

    const panel = this.add.graphics(0, 0)
    panel.beginFill(0x3b2d4f, 0.88)
    panel.drawRoundedRect(40, 30, 720, 540, 16)
    panel.endFill()

    const title = this.add.text(400, 72, 'Como jogar', textStyle(24, '#ffd1e3'))
    title.anchor.setTo(0.5)

    const intro = this.add.text(400, 140,
      'Monte uma casinha que os gatinhos amem!\n\n' +
      'Quando um gatinho mostrar um balãozinho,\n' +
      'é uma NECESSIDADE dele. ARRASTE o gatinho\n' +
      'até o item certo da sala:',
      textStyle(11, '#ffffff', { strokeThickness: 0 }))
    intro.anchor.setTo(0.5, 0)
    intro.lineSpacing = 6

    // balãozinho -> item
    NEEDS.forEach((need, i) => {
      const x = 120 + i * 140
      const b = this.add.sprite(x, 330, 'balaozinho', i)
      b.anchor.setTo(0.5, 1)
      const seta = this.add.text(x, 348, '▼', textStyle(10, '#ffd1e3', { strokeThickness: 0 }))
      seta.anchor.setTo(0.5, 0)
      const item = this.add.sprite(x, 395, need.item, 0)
      item.anchor.setTo(0.5)
      if (item.width > 104) item.scale.setTo(104 / item.width)
      const nome = this.add.text(x, 428, need.nome, textStyle(8, '#ffffff', { strokeThickness: 0 }))
      nome.anchor.setTo(0.5, 0)
    })

    const hearts = makeHeart(this.game)
    for (let i = 0; i < 3; i++) this.add.sprite(100 + i * 18, 462, hearts)
    const pac = this.add.text(166, 458,
      '= paciência. Demorou? Perde um coração.\n' +
      'No último ele fica VERMELHO piscando: se demorar\n' +
      'mais, ele some (-1 vida, -1 gatineo). 0 vidas = fim!',
      textStyle(8, '#ffffff', { strokeThickness: 0, align: 'left' }))
    pac.lineSpacing = 6

    const go = this.add.text(400, 530, 'clique pra jogar!', textStyle(14, '#7bd389'))
    go.anchor.setTo(0.5)
    this.add.tween(go).to({ alpha: 0.3 }, 600, Phaser.Easing.Sinusoidal.InOut, true, 0, -1, true)

    // atraso curtinho pro clique da tela anterior não pular as instruções
    this.time.events.add(400, () => {
      this.input.onDown.addOnce(() => this.state.start('Game'))
    })
  }
}
