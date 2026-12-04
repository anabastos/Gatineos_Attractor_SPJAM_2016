import 'pixi'
import 'p2'
import Phaser from 'phaser'

import BootState from './states/Boot'
import SplashState from './states/Splash'
import StartState from './states/Start'
import InstructionsState from './states/Instructions'
import GameState from './states/Game'
import GameOverState from './states/GameOver'

class Game extends Phaser.Game {

  constructor () {
    // resolução fixa: o Boot escala pra caber na tela (antes o canvas encolhia
    // e cortava o que ficava depois de x=600, tipo o brinquedinho)
    super(800, 600, Phaser.AUTO, 'content', null, false, false)

    this.state.add('Boot', BootState, false)
    this.state.add('Splash', SplashState, false)
    this.state.add('Start', StartState, false)
    this.state.add('Instructions', InstructionsState, false)
    this.state.add('Game', GameState, false)
    this.state.add('GameOver', GameOverState, false)

    this.state.start('Boot')
  }
}

window.game = new Game()
