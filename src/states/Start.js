import Phaser from 'phaser'
import { textStyle, icons, plaque, rand, startMusic, PAL } from '../utils'
import { COAT_KEYS, coatKey } from '../coats'

// Tela de Game Start: título + "clique pra começar" -> instruções
export default class extends Phaser.State {
  create () {
    this.add.sprite(0, 0, 'background')
    const ic = icons(this.game)

    // coraçõezinhos subindo (atrás de tudo)
    this.time.events.loop(500, () => {
      const h = this.add.sprite(Math.round(rand(60, 740) / 4) * 4, 620, ic.heart)
      this.world.sendToBack(h)
      this.world.moveUp(h) // fica logo acima do cenário
      this.add.tween(h).to({ y: rand(300, 450), alpha: 0 }, rand(2500, 4000), Phaser.Easing.Linear.None, true)
        .onComplete.addOnce(() => h.destroy())
    })

    // gatinhos de enfeite andando de um lado pro outro, cada um de uma pelagem
    const coats = Phaser.ArrayUtils.shuffle(COAT_KEYS.slice()).slice(0, 2)
    coats.forEach((k, i) => {
      const cat = this.add.sprite(i ? 860 : -60, i ? 580 : 524, coatKey(k))
      cat.anchor.setTo(0.5, 0.9)
      cat.scale.setTo(i ? 1 : -1, 1)
      cat.animations.add('walk', [0, 1], 4, true).play()
      const ida = this.add.tween(cat).to({ x: i ? -60 : 860 }, 7000 + i * 1500, Phaser.Easing.Linear.None, true, i * 1200, -1, true)
      ida.onLoop.add(() => { cat.scale.x *= -1 })
    })

    // placa grande no estilo da placa do título na parede
    const panel = this.add.group()
    plaque(this.game, 176, 124, 448, 208, panel)
    const title = this.add.text(400, 196, 'Gatineos\nAttractor', textStyle(32, PAL.white), panel)
    title.anchor.setTo(0.5)
    title.lineSpacing = 12
    const sub = this.add.text(400, 288, 'SPJAM 2016', textStyle(16, PAL.pinkLight), panel)
    sub.anchor.setTo(0.5)
    this.add.tween(panel).to({ y: -8 }, 1200, Phaser.Easing.Sinusoidal.InOut, true, 0, -1, true)

    const go = this.add.text(400, 372, 'clique pra começar', textStyle(16, PAL.cta))
    go.anchor.setTo(0.5)
    this.add.tween(go).to({ alpha: 0.3 }, 600, Phaser.Easing.Sinusoidal.InOut, true, 0, -1, true)

    const nota = this.add.text(400, 412, 'com musiquinha', textStyle(8, PAL.pinkLight))
    nota.anchor.setTo(0.5)
    this.add.sprite(316, 400, ic.note)
    this.add.sprite(464, 400, ic.note)

    this.input.onDown.addOnce(() => {
      // o navegador só deixa tocar som depois de um clique, então a música começa aqui
      startMusic(this.game)
      this.state.start('Instructions')
    })
  }
}
