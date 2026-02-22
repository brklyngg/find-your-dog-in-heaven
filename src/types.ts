export type RevealAnimation = 'lift' | 'unfold' | 'shake' | 'glow'

export interface BeltItem {
  id: string
  label: string          // First impression text (what it looks like)
  revealLabel: string    // What it actually is (shown after checking)
  caption: string        // One-liner caption (shown after reveal)
  firstImpression: string // sprite filename in public/sprites/
  reveal: string          // reveal sprite filename in public/sprites/
  revealAnimation: RevealAnimation
}

export interface DogRevealScenario {
  id: string
  firstImpression: string // sprite filename
  revealLabel: string
  caption: string
  revealAnimation: RevealAnimation
}

export interface ItemsData {
  items: BeltItem[]
  dogRevealScenarios: DogRevealScenario[]
}

// Runtime type for an item slot that might be the dog
export type QueueEntry =
  | BeltItem
  | (DogRevealScenario & { isTheDog: true; label: string; reveal: string })

export interface GameState {
  dogFound: boolean
  itemsChecked: number
  runCount: number
  dogPositionIndex: number  // where the dog was injected (0-indexed)
  dogScenarioId: string     // which reveal scenario was used
}
