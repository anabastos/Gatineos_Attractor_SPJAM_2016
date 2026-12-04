import Phaser from 'phaser'
import { textStyle } from '../utils'

export default class extends Phaser.State {
  init (pontos = 0, gatineos = 0) {
    this.pontos = pontos
    this.gatineos = gatineos
  }

  create () {
    this.add.sprite(0, 0, 'background')
    const panel = this.add.graphics(0, 0)
    panel.beginFill(0x3b2d4f, 0.88)
    panel.drawRoundedRect(160, 150, 480, 300, 16)
    panel.endFill()

    const t = this.add.text(400, 210, 'fim de jogo!', textStyle(24, '#ffd1e3'))
    t.anchor.setTo(0.5)

    const s = this.add.text(400, 300,
      'Os gatinhos ficaram bravos e\nforam embora...\n\n' +
      'Pontos de Atração: ' + this.pontos + '\nGatineos que vieram: ' + this.gatineos,
      textStyle(11, '#ffffff', { strokeThickness: 0 }))
    s.anchor.setTo(0.5)
    s.lineSpacing = 6

    const go = this.add.text(400, 405, 'clique pra jogar de novo', textStyle(12, '#7bd389'))
    go.anchor.setTo(0.5)
    this.add.tween(go).to({ alpha: 0.3 }, 600, Phaser.Easing.Sinusoidal.InOut, true, 0, -1, true)

    // pequeno atraso pra um clique perdido do jogo não pular a tela
    this.time.events.add(700, () => {
      this.input.onDown.addOnce(() => this.state.start('Game'))
    })
  }
}
