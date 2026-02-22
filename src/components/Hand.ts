import Phaser from 'phaser'

/**
 * Hand — the player's cursor.
 *
 * Uses sprite images 'hand-open' and 'hand-closed' when art is available.
 * Falls back to a simple circle placeholder until sprites are loaded.
 *
 * Usage: instantiate in GameScene.create() after preloading hand sprites.
 */
export class Hand {
  private cursor: Phaser.GameObjects.Image | Phaser.GameObjects.Arc
  private scene: Phaser.Scene
  private hasSprites: boolean

  constructor(scene: Phaser.Scene) {
    this.scene = scene

    // Check if hand sprites have been loaded; fall back to circle otherwise
    this.hasSprites = scene.textures.exists('hand-open')

    if (this.hasSprites) {
      this.cursor = scene.add.image(0, 0, 'hand-open').setDepth(100).setOrigin(0.2, 0.1)
    } else {
      // Placeholder: a simple circle that approximates a cursor
      this.cursor = scene.add.circle(0, 0, 18, 0xffe0c8, 1).setDepth(100)
      this.cursor.setStrokeStyle(2, 0x8a5030)
    }

    // Hide system cursor
    scene.input.setDefaultCursor('none')

    scene.input.on('pointermove', (ptr: Phaser.Input.Pointer) => {
      this.cursor.setPosition(ptr.x, ptr.y)
    })

    scene.input.on('pointerdown', () => {
      if (this.hasSprites) {
        (this.cursor as Phaser.GameObjects.Image).setTexture('hand-closed')
      } else {
        this.cursor.setScale(0.85)
      }
    })

    scene.input.on('pointerup', () => {
      if (this.hasSprites) {
        (this.cursor as Phaser.GameObjects.Image).setTexture('hand-open')
      } else {
        this.cursor.setScale(1)
      }
    })
  }

  destroy() {
    this.cursor.destroy()
    this.scene.input.setDefaultCursor('default')
  }
}
