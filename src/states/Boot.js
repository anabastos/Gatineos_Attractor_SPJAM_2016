import Phaser from 'phaser'
import WebFont from 'webfontloader'

export default class extends Phaser.State {
  init () {
    this.stage.backgroundColor = '#EDEEC9'
    this.fontsReady = false
    this.fontsLoaded = this.fontsLoaded.bind(this)

    // resolução fixa 800x600, escalada pra caber na janela e centralizada
    this.scale.scaleMode = Phaser.ScaleManager.SHOW_ALL
    this.scale.pageAlignHorizontally = true
    this.scale.pageAlignVertically = true
    this.stage.smoothed = false // pixel art nítida
    Phaser.Canvas.setImageRenderingCrisp(this.game.canvas)
    // posições inteiras: nada de pixel "meio borrado" quando algo anda ou balança
    this.game.renderer.renderSession.roundPixels = true
  }

  preload () {
    WebFont.load({
      // fonte servida junto com o jogo (assets/fonts), sem depender do Google
      custom: {
        families: ['Press Start 2P'],
        urls: ['assets/fonts/fonts.css']
      },
      active: this.fontsLoaded,
      inactive: this.fontsLoaded // se a fonte falhar, segue com a padrão em vez de travar
    })
    // garantia extra: nunca ficar preso no "loading"
    setTimeout(this.fontsLoaded, 4000)

    let text = this.add.text(this.world.centerX, this.world.centerY, 'carregando...', { font: '16px Arial', fill: '#999999', align: 'center' })
    text.anchor.setTo(0.5, 0.5)

    this.load.image('loaderBg', './assets/images/loader-bg.png')
    this.load.image('loaderBar', './assets/images/loader-bar.png')
  }

  render () {
    if (this.fontsReady && !this.started) {
      this.started = true
      this.state.start('Splash')
    }
  }

  fontsLoaded () {
    this.fontsReady = true
  }
}
