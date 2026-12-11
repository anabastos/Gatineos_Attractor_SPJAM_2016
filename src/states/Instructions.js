import Phaser from 'phaser'
import { NEEDS } from '../sprites/Gatineo'
import { textStyle, icons, plaque, PAL } from '../utils'

// Tela de instruções: aparece depois do Start, clique pra jogar
export default class extends Phaser.State {
  create () {
    this.add.sprite(0, 0, 'background')
    const ic = icons(this.game)

    plaque(this.game, 32, 24, 736, 552)

    const title = this.add.text(400, 72, 'Como jogar', textStyle(32, PAL.white))
    title.anchor.setTo(0.5)

    const intro = this.add.text(400, 120,
      'Quando um gatinho pedir algo\n' +
      'no balãozinho, ARRASTE ele\n' +
      'até o item certo da sala:',
      textStyle(16, PAL.white))
    intro.anchor.setTo(0.5, 0)
    intro.lineSpacing = 8

    // balãozinho -> item
    NEEDS.forEach((need, i) => {
      const x = 128 + i * 136
      const b = this.add.sprite(x, 300, 'balaozinho', i)
      b.anchor.setTo(0.5, 1)
      const seta = this.add.sprite(x, 316, ic.arrow)
      seta.anchor.setTo(0.5, 0)
      const item = this.add.sprite(x, 368, need.item, 0)
      item.anchor.setTo(0.5)
      const nome = this.add.text(x, 400, need.nome, textStyle(8, PAL.white))
      nome.anchor.setTo(0.5, 0)
    })

    // paciência (corações em cima do gatinho)
    for (let i = 0; i < 3; i++) this.add.sprite(80 + i * 32, 436, i < 2 ? ic.heart : ic.heartEmpty)
    this.add.text(192, 434,
      'paciência do gatinho. Acabou?\nele vai embora bravo!',
      textStyle(8, PAL.white, { align: 'left' })).lineSpacing = 8

    // vidas da casa (carinhas no placar)
    for (let i = 0; i < 3; i++) this.add.sprite(80 + i * 36, 480, i < 2 ? ic.cat : ic.catEmpty)
    this.add.text(192, 482,
      'vidas da casa: cada gatinho que\nvai embora leva uma. 0 = fim!',
      textStyle(8, PAL.white, { align: 'left' })).lineSpacing = 8

    const go = this.add.text(400, 540, 'clique pra jogar!', textStyle(16, PAL.cta))
    go.anchor.setTo(0.5)
    this.add.tween(go).to({ alpha: 0.3 }, 600, Phaser.Easing.Sinusoidal.InOut, true, 0, -1, true)

    // atraso curtinho pro clique da tela anterior não pular as instruções
    this.time.events.add(400, () => {
      this.input.onDown.addOnce(() => this.state.start('Game'))
    })
  }
}
