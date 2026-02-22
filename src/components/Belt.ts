import Phaser from 'phaser'
import { Item } from './Item'
import { QueueEntry } from '../types'

const BELT_SPEED_PX_PER_MS = 0.09     // normal speed
const BELT_SPEED_SLOW_PX_PER_MS = 0.025 // hover speed
const ITEM_SPACING = 340              // horizontal gap between item centers
const BELT_Y = 360                    // vertical center of belt
const SPAWN_X = 1400                  // where items enter from the right
const DESPAWN_X = -250               // where items exit off the left

export class Belt {
  private scene: Phaser.Scene
  private items: Item[] = []
  private queue: QueueEntry[]
  private queueIndex = 0
  private nextSpawnX = SPAWN_X
  private isHovered = false

  constructor(scene: Phaser.Scene, queue: QueueEntry[]) {
    this.scene = scene
    this.queue = queue

    // Pre-populate with a few items so belt isn't empty at start
    for (let i = 0; i < 4; i++) {
      this.spawnNext(SPAWN_X - i * ITEM_SPACING)
    }

    // Track hover state: slow belt when pointer is over any item
    scene.input.on('pointermove', (ptr: Phaser.Input.Pointer) => {
      this.isHovered = this.items.some((item) => item.containsPoint(ptr.x, ptr.y))
    })
  }

  private spawnNext(atX?: number) {
    if (this.queueIndex >= this.queue.length) return
    const data = this.queue[this.queueIndex++]
    const x = atX ?? this.nextSpawnX
    const item = new Item(this.scene, x, BELT_Y, data)
    this.items.push(item)
  }

  update(delta: number) {
    const speed = this.isHovered ? BELT_SPEED_SLOW_PX_PER_MS : BELT_SPEED_PX_PER_MS
    const dx = speed * delta

    for (const item of this.items) {
      if (!item.isBeingRevealed) {
        item.x -= dx
      }
    }

    // Spawn a new item when the rightmost item has moved far enough
    const rightmost = this.items.reduce(
      (max, item) => (item.x > max ? item.x : max),
      -Infinity
    )
    if (rightmost < this.scene.scale.width + ITEM_SPACING / 2) {
      this.nextSpawnX = rightmost + ITEM_SPACING
      this.spawnNext()
    }

    // Despawn items that have scrolled fully off the left edge
    this.items = this.items.filter((item) => {
      if (item.x < DESPAWN_X) {
        item.destroy()
        return false
      }
      return true
    })
  }
}
