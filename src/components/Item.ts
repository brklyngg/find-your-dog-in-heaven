import Phaser from 'phaser'
import { QueueEntry, RevealAnimation } from '../types'

const ITEM_SIZE = 200
const CAPTION_Y_OFFSET = 140

// Map animation type → tween params
const REVEAL_TWEENS: Record<RevealAnimation, Partial<Phaser.Types.Tweens.TweenBuilderConfig>> = {
  lift: { scaleX: 1.25, scaleY: 1.25, y: '-=30', ease: 'Back.easeOut' },
  unfold: { scaleX: 1.3, scaleY: 1.3, ease: 'Expo.easeOut' },
  shake: { angle: { from: -6, to: 6 }, ease: 'Sine.easeInOut' },
  glow: { scaleX: 1.2, scaleY: 1.2, alpha: 1.0, ease: 'Sine.easeOut' },
}

export class Item {
  private scene: Phaser.Scene
  private container: Phaser.GameObjects.Container
  private sprite: Phaser.GameObjects.Rectangle // TODO: replace with Image when art exists
  private captionText: Phaser.GameObjects.Text
  private data: QueueEntry

  public isBeingRevealed = false
  public isChecked = false

  get x() { return this.container.x }
  set x(val: number) { this.container.x = val }

  constructor(scene: Phaser.Scene, x: number, y: number, data: QueueEntry) {
    this.scene = scene
    this.data = data
    this.container = scene.add.container(x, y)

    // ── Sprite placeholder ────────────────────────────────────────────────
    // Replace this.sprite with scene.add.image() once art is loaded:
    //   const img = scene.add.image(0, 0, data.firstImpression)
    //   img.setDisplaySize(ITEM_SIZE, ITEM_SIZE)
    const isTheDog = 'isTheDog' in data && data.isTheDog
    
    // Warm, heavenly palette instead of random RGB
    // Cycle through warm creams, soft blues, pale golds, dusty pinks
    const warmColors = [
      0xf5f0e8, // cream
      0xfff8ea, // pale cream
      0xe8d5c4, // taupe
      0xd4c5b9, // greige
      0xe8d9d0, // dusty pink
      0xd4e8f0, // pale blue
      0xf0e8d4, // warm sand
      0xe8e0d4, // linen
    ]
    const colorIndex = Math.abs(this.hashString(data.label || data.revealLabel)) % warmColors.length
    const fillColor = isTheDog ? 0xa8d8ea : warmColors[colorIndex]
    
    this.sprite = scene.add.rectangle(0, 0, ITEM_SIZE, ITEM_SIZE, fillColor)
    this.sprite.setStrokeStyle(3, 0xb8a896)

    // First-impression label (what it looks like before checking)
    const labelText = scene.add
      .text(0, ITEM_SIZE / 2 + 12, this.truncate(data.label ?? data.revealLabel, 40), {
        fontSize: '13px',
        color: '#5a4030',
        fontFamily: 'Georgia, serif',
        align: 'center',
        wordWrap: { width: ITEM_SIZE + 40 },
      })
      .setOrigin(0.5, 0)

    // Caption text (hidden until reveal)
    this.captionText = scene.add
      .text(0, -CAPTION_Y_OFFSET, '', {
        fontSize: '16px',
        color: '#3d2b1f',
        fontFamily: 'Georgia, serif',
        fontStyle: 'italic',
        align: 'center',
        wordWrap: { width: ITEM_SIZE + 80 },
      })
      .setOrigin(0.5, 1)
      .setVisible(false)

    this.container.add([this.sprite, labelText, this.captionText])

    // Make interactive
    this.sprite.setInteractive({ cursor: 'pointer', useHandCursor: true })
    this.sprite.on('pointerdown', () => this.check())
    this.sprite.on('pointerover', () => {
      if (!this.isChecked) this.container.setScale(1.04)
    })
    this.sprite.on('pointerout', () => {
      if (!this.isChecked) this.container.setScale(1)
    })
  }

  containsPoint(worldX: number, worldY: number): boolean {
    const localX = worldX - this.container.x
    const localY = worldY - this.container.y
    return (
      Math.abs(localX) <= ITEM_SIZE / 2 &&
      Math.abs(localY) <= ITEM_SIZE / 2
    )
  }

  private check() {
    if (this.isChecked || this.isBeingRevealed) return
    this.isChecked = true
    this.isBeingRevealed = true

    this.scene.events.emit('itemChecked')

    const animKey = (this.data as { revealAnimation?: RevealAnimation }).revealAnimation ?? 'lift'
    const tweenParams = REVEAL_TWEENS[animKey]

    this.scene.tweens.add({
      targets: this.container,
      duration: 220,
      yoyo: animKey === 'shake',
      repeat: animKey === 'shake' ? 2 : 0,
      ...tweenParams,
      onComplete: () => {
        // Show reveal caption
        this.captionText.setText(`"${this.data.caption}"`).setVisible(true).setAlpha(0)
        this.scene.tweens.add({
          targets: this.captionText,
          alpha: 1,
          duration: 400,
          ease: 'Sine.easeIn',
        })

        // TODO: swap sprite to reveal image:
        //   (this.sprite as unknown as Phaser.GameObjects.Image).setTexture(this.data.reveal)

        this.isBeingRevealed = false

        // If this is the dog — emit to Game scene
        const isTheDog = 'isTheDog' in this.data && this.data.isTheDog
        if (isTheDog) {
          this.scene.events.emit('dogFound')
        }
      },
    })
  }

  destroy() {
    this.container.destroy()
  }

  private truncate(str: string, max: number) {
    return str.length > max ? str.slice(0, max) + '…' : str
  }

  // Consistent hash-based color assignment (same item always gets same color)
  private hashString(str: string): number {
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i)
      hash = (hash << 5) - hash + char
      hash = hash & hash // Convert to 32bit integer
    }
    return hash
  }
}
