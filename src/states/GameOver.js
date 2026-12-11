import Phaser from 'phaser'
import { textStyle, icons, plaque, PAL } from '../utils'

export default class extends Phaser.State {
  init (pontos = 0, gatineos = 0) {
    this.pontos = pontos
    this.gatineos = gatineos
  }

  create () {
    this.add.sprite(0, 0, 'background')
    const ic = icons(this.game)
    plaque(this.game, 144, 136, 512, 328)

    const t = this.add.text(400, 192, 'fim de jogo!', textStyle(32, PAL.white))
    t.anchor.setTo(0.5)

    const s = this.add.text(400, 252,
      'Os gatinhos ficaram\nbravos e foram embora...',
      textStyle(16, PAL.white))
    s.anchor.setTo(0.5)
    s.lineSpacing = 8

    // pontos e gatineos com os mesmos ícones do placar
    this.add.sprite(232, 304, ic.heart)
    this.add.text(276, 308, this.pontos + ' pontos', textStyle(16, PAL.pinkLight, { align: 'left' }))
    this.add.sprite(228, 344, ic.cat)
    this.add.text(276, 352, this.gatineos + ' gatineos', textStyle(16, PAL.pinkLight, { align: 'left' }))

    const go = this.add.text(400, 420, 'clique pra jogar de novo', textStyle(16, PAL.cta))
    go.anchor.setTo(0.5)
    this.add.tween(go).to({ alpha: 0.3 }, 600, Phaser.Easing.Sinusoidal.InOut, true, 0, -1, true)

    // pequeno atraso pra um clique perdido do jogo não pular a tela
    this.time.events.add(700, () => {
      this.input.onDown.addOnce(() => this.state.start('Game'))
    })
  }
}
