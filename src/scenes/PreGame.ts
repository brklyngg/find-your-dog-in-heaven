import Phaser from 'phaser'

// The 6-panel pre-game comic strip sequence
const PANELS = [
  {
    caption: 'This is Pina.',
    // TODO: replace with generated Recraft/Midjourney panel art
    // Panel: dog running through a field, ears flopping, tail spinning
  },
  {
    caption: 'She was very good at being a dog.',
    // Panel: dog asleep on couch cushion, impossibly comfortable
  },
  {
    caption: 'Also at looking worried about things\nthat weren\'t happening.',
    // Panel: dog looking directly at camera, slightly concerned
  },
  {
    caption: 'And at going extremely fast\nfor no reason.',
    // Panel: dog mid-zoomie, blur of blue-grey fur
  },
  {
    caption: 'She left recently.',
    // Panel: dog looking out a window, soft light, quiet moment
  },
  {
    caption: 'Heaven is large.\nShe\'s here somewhere.\n\nFind her.',
    // Panel: a conveyor belt stretching into soft golden light
    isLast: true,
  },
]

export class PreGameScene extends Phaser.Scene {
  private currentPanel = 0
  private panelText!: Phaser.GameObjects.Text
  private continueHint!: Phaser.GameObjects.Text
  private bg!: Phaser.GameObjects.Rectangle

  constructor() {
    super({ key: 'PreGame' })
  }

  preload() {
    // TODO: load panel art as it's generated
    // this.load.image('panel-0', 'sprites/panel-pina-running.png')
    // this.load.image('panel-1', 'sprites/panel-pina-couch.png')
    // ... etc
  }

  create() {
    const { width, height } = this.scale

    // Warm parchment background
    this.bg = this.add.rectangle(0, 0, width, height, 0xf5e6c8).setOrigin(0)

    // TODO: panel image placeholder (replace with actual panel art)
    const panelPlaceholder = this.add.rectangle(width / 2, height / 2 - 60, 600, 300, 0xe8d5b0)
      .setOrigin(0.5)
      .setStrokeStyle(2, 0xc4a882)

    // Panel caption text
    this.panelText = this.add.text(width / 2, height / 2 + 120, '', {
      fontSize: '28px',
      color: '#3d2b1f',
      fontFamily: 'Georgia, serif',
      align: 'center',
      lineSpacing: 8,
      wordWrap: { width: 700 },
    }).setOrigin(0.5)

    // Continue hint
    this.continueHint = this.add.text(width / 2, height - 60, 'click to continue →', {
      fontSize: '16px',
      color: '#a08060',
      fontFamily: 'Georgia, serif',
    }).setOrigin(0.5)

    // Gentle blink on continue hint
    this.tweens.add({
      targets: this.continueHint,
      alpha: 0.3,
      duration: 1000,
      yoyo: true,
      repeat: -1,
    })

    this.showPanel(0)

    this.input.on('pointerdown', () => this.advancePanel())
    this.input.keyboard?.on('keydown-SPACE', () => this.advancePanel())
    this.input.keyboard?.on('keydown-ENTER', () => this.advancePanel())
  }

  private showPanel(index: number) {
    const panel = PANELS[index]
    this.panelText.setText(panel.caption).setAlpha(0)

    this.tweens.add({
      targets: this.panelText,
      alpha: 1,
      duration: 400,
      ease: 'Sine.easeIn',
    })

    if (panel.isLast) {
      this.continueHint.setText('[ BEGIN ]')
    }
  }

  private advancePanel() {
    this.currentPanel++
    if (this.currentPanel >= PANELS.length) {
      this.cameras.main.fade(600, 245, 230, 200)
      this.time.delayedCall(600, () => this.scene.start('Game'))
    } else {
      this.showPanel(this.currentPanel)
    }
  }
}
