# CLAUDE.md — Find Your Dog in Heaven

> A browser-based hide-and-seek game where the player is a disembodied hand searching
> for their recently deceased dog on a heavenly conveyor belt.
> Built with Phaser 3 + Vite + TypeScript.

---

## What This Is

A conveyor belt of celestial objects scrolls right to left. The player clicks each one
to check it. Most are funny/touching non-dogs. One is your dog — randomly placed and
randomly hiding somewhere different every run.

**Tone:** Adorable and devastating. Like Fantastic Mr. Fox meets grief.

**Full spec:** See `specs/find-your-dog-in-heaven.md` in the parent repo, or ask Gary to paste it.

---

## What's Already Done (Pre-Built Scaffold)

| ✅ Done | File |
|---|---|
| Project scaffold | `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html` |
| TypeScript types | `src/types.ts` |
| Scene: PreGame | `src/scenes/PreGame.ts` — 6-panel comic story, click to advance |
| Scene: Game | `src/scenes/Game.ts` — belt setup, double randomization logic |
| Scene: Win | `src/scenes/Win.ts` — reveal payoff, replay |
| Component: Belt | `src/components/Belt.ts` — scrolling, hover-to-slow, item spawning |
| Component: Item | `src/components/Item.ts` — click to check, reveal animations, dog detection |
| Component: Hand | `src/components/Hand.ts` — custom cursor, open/close states |
| Data: items.json | `src/data/items.json` — all 100 belt items + 15 dog reveal scenarios |

**The game is playable in placeholder mode right now.**
Run `npm install && npm run dev` to see it.
Items appear as colored rectangles until sprites are added.

---

## Session 1 Task: Make the Core Loop Polished

The scaffold is working but uses placeholder rectangles. Your Session 1 goal:

1. **Verify the loop works end-to-end**
   - Belt scrolls, items spawn, clicking reveals caption, dog is found → Win scene
   - Fix any TypeScript errors (`npm run build` should pass cleanly)

2. **Improve the placeholder art**
   Until real Recraft/Midjourney sprites arrive, make placeholders feel intentional:
   - Give each item a consistent warm-parchment aesthetic (not random colors)
   - Add a simple label on each item's "face" showing the first impression
   - Make the belt background feel like a heavenly baggage claim (warm ochre/cream tones)

3. **Hook up the Hand component**
   `Game.ts` has a placeholder cursor. Instantiate `Hand` in `GameScene.create()` and
   remove the duplicate pointer tracking code.

4. **Belt feel**
   - The hover-to-slow mechanic should feel smooth (it does, but test it)
   - Items should not stack or overlap when belt is slow
   - Off-screen items should despawn cleanly

5. **Win scene polish**
   - The "tail wag" placeholder (rotating rectangle) should feel charming, not glitchy
   - Reveal text and caption should fade in with the sequence in `Win.ts`
   - "You checked X things before you found her" stat is already wired in

---

## Key Architecture Decisions (Do Not Change Without Discussion)

### Double Randomization
The dog is **not** in `items.json`. It is injected at runtime in `Game.ts`:

```typescript
const dogPosition = Phaser.Math.Between(DOG_MIN_POSITION, DOG_MAX_POSITION) // 5–85
const dogScenario = Phaser.Utils.Array.GetRandom(data.dogRevealScenarios)
```

Do not add `isTheDog: true` to any item in `items.json`. The injection is intentional.

### No Fixed Dog Position
The dog can appear anywhere between item 5 and item 85 of the queue.
Items 97–100 in `items.json` are regular belt items, not "almost there" signals.

### items.json Structure
```
items[]          — 100 regular belt items (never the dog)
dogRevealScenarios[] — 15 different hiding spots (one picked per run)
```

### Reveal Animations
Four types: `lift`, `unfold`, `shake`, `glow`
All are implemented as Phaser tweens in `Item.ts`.

---

## Art Integration (When Sprites Are Ready)

In `Item.ts`, find the comment `// TODO: replace this.sprite with Image` and swap:

```typescript
// Before (placeholder):
this.sprite = scene.add.rectangle(0, 0, ITEM_SIZE, ITEM_SIZE, fillColor)

// After (with real art):
const img = scene.add.image(0, 0, data.firstImpression)
img.setDisplaySize(ITEM_SIZE, ITEM_SIZE)
// then: this.container.add(img) instead of this.sprite
```

Sprites live in `public/sprites/`. Filenames match the `firstImpression` and `reveal`
fields in `items.json`.

---

## Art Style Reference

All sprites should match this prompt prefix:
> *"Wes Anderson stop-motion puppet aesthetic, warm ochre palette, felt texture,
> slightly imperfect edges, flat 2D illustration, handmade quality, gentle grain
> —no photography —no 3D render"*

Generate with Recraft v3 (for belt items) or Midjourney v7 (for hero art).
Export as transparent PNG, 400×400px minimum (2x for retina).

---

## Running Locally

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # TypeScript check + Vite build
npm run preview   # Preview the built dist/
```

---

## Deployment

Vercel. Auto-deploys on push to `main`.
`vercel.json` is already configured.

```bash
git push origin main  # triggers auto-deploy
```

---

## What NOT to Change

- The double-randomization logic in `Game.ts` (dog position + reveal scenario)
- The `items.json` schema (100 items + dogRevealScenarios array)
- Scene keys: `'PreGame'`, `'Game'`, `'Win'`
- The `QueueEntry` type in `types.ts` — it's the union type for regular + dog items

---

*Scaffold prepared by Jerome · Feb 22, 2026*
