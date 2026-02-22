import Phaser from 'phaser'
import { PreGameScene } from './scenes/PreGame'
import { GameScene } from './scenes/Game'
import { WinScene } from './scenes/Win'

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 1280,
  height: 720,
  backgroundColor: '#f5e6c8',
  scene: [PreGameScene, GameScene, WinScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    parent: document.body,
  },
  input: {
    mouse: {
      preventDefaultWheel: true,
    },
  },
}

export default new Phaser.Game(config)
