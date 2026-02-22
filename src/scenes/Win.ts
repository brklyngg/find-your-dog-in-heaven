import Phaser from 'phaser'
import { DogRevealScenario } from '../types'

interface WinData {
  scenario: DogRevealScenario
  itemsChecked: number
}

export class WinScene extends Phaser.Scene {
  private scenario!: DogRevealScenario
  private itemsChecked = 0

  constructor() {
    super({ key: 'Win' })
  }

  init(data: WinData) {
    this.scenario = data.scenario
    this.itemsChecked = data.itemsChecked
  }

  create() {
    const { width, height } = this.scale

    // Warm white glow
    this.add.rectangle(0, 0, width, height, 0xfffdf5).setOrigin(0)

    // Subtle radial glow effect (placeholder — animate in with tweens)
    const glow = this.add
      .circle(width / 2, height / 2, 350, 0xffe8a0, 0.25)
      .setDepth(0)
    this.tweens.add({
      targets: glow,
      scaleX: 1.2,
      scaleY: 1.2,
      alpha: 0.15,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })

    // TODO: replace with actual dog found sprite/animation
    const dogPlaceholder = this.add
      .rectangle(width / 2, height / 2 - 100, 200, 200, 0x4a7fc1)
      .setOrigin(0.5)
      .setDepth(1)
    // Gentle tail-wag: oscillate rotation
    this.tweens.add({
      targets: dogPlaceholder,
      angle: { from: -8, to: 8 },
      duration: 300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })

    // Reveal text — fade in
    const revealText = this.add
      .text(width / 2, height / 2 + 60, this.scenario.revealLabel, {
        fontSize: '26px',
        color: '#3d2b1f',
        fontFamily: 'Georgia, serif',
        align: 'center',
        lineSpacing: 6,
        wordWrap: { width: 680 },
      })
      .setOrigin(0.5)
      .setAlpha(0)
      .setDepth(2)

    // Caption — italic, lighter
    const captionText = this.add
      .text(width / 2, height / 2 + 150, `"${this.scenario.caption}"`, {
        fontSize: '22px',
        color: '#8a7060',
        fontFamily: 'Georgia, serif',
        fontStyle: 'italic',
        align: 'center',
      })
      .setOrigin(0.5)
      .setAlpha(0)
      .setDepth(2)

    // Sequence: reveal → caption → replay hint
    this.tweens.add({
      targets: revealText,
      alpha: 1,
      duration: 800,
      ease: 'Sine.easeIn',
      delay: 600,
      onComplete: () => {
        this.tweens.add({
          targets: captionText,
          alpha: 1,
          duration: 600,
          delay: 400,
          ease: 'Sine.easeIn',
          onComplete: () => this.showReplayHint(),
        })
      },
    })
  }

  private showReplayHint() {
    const { width, height } = this.scale

    const stats = this.add
      .text(
        width / 2,
        height - 90,
        `you checked ${this.itemsChecked} thing${this.itemsChecked !== 1 ? 's' : ''} before you found her`,
        {
          fontSize: '14px',
          color: '#b09880',
          fontFamily: 'Georgia, serif',
          fontStyle: 'italic',
        }
      )
      .setOrigin(0.5)
      .setAlpha(0)

    const replay = this.add
      .text(width / 2, height - 55, 'play again', {
        fontSize: '18px',
        color: '#8a7060',
        fontFamily: 'Georgia, serif',
      })
      .setOrigin(0.5)
      .setAlpha(0)
      .setInteractive({ cursor: 'pointer' })

    replay.on('pointerover', () => replay.setColor('#3d2b1f'))
    replay.on('pointerout', () => replay.setColor('#8a7060'))
    replay.on('pointerdown', () => {
      this.cameras.main.fade(500, 245, 230, 200)
      this.time.delayedCall(500, () => this.scene.start('PreGame'))
    })

    this.tweens.add({
      targets: [stats, replay],
      alpha: 1,
      duration: 600,
      delay: 300,
      ease: 'Sine.easeIn',
    })
  }
}
