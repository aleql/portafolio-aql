# Clay photos for the maze

Drop photos here with these exact names and the maze picks them up on the next
page load. Until a file exists, a generated placeholder is used.

| File | What to sculpt | Notes |
|---|---|---|
| `brick.jpg` | A patch of wall bricks, about 3 bricks wide × 7 rows | Default wall. Should tile left-to-right (bricks cut at the left edge continue on the right edge). |
| `relief.jpg` | A carved panel: spirals, swirls, faces | Used on the walls beside the About and project rooms. |
| `floor.jpg` | Square floor slabs, about 6 × 6 | Seen at a steep angle, so keep the gaps deep and dark. |
| `ceiling.jpg` | Rough, lumpy flattened clay | Low contrast. It's rendered darker than the walls. |
| `gate.jpg` | An arch/doorway made of slabs | Entrance (behind you at the start) and exit. |
| `creatures/<slug>.png` | One creature per project | Transparent background. Slugs: `claws-cue-balls`, `rock-goblin`, `bit-heroes-quest`, `eye-search`, `kanamura`. |

## How to shoot

- **Colour doesn't matter.** The shader only reads brightness and repaints it
  with the indigo / lavender / cream palette. Plain grey or white clay is easiest.
- **Light from the top-left at a low angle** (a desk lamp works). This brings out
  fingerprints and edges, and matches the light direction of the placeholders.
  Avoid flash.
- **Shoot straight on**, phone parallel to the surface, so bricks stay rectangular.
- **Crop to a square, about 1024 × 1024**, then raise the contrast. Gaps between
  bricks should be close to black, and the tops of bricks close to white.
- **Creatures:** shoot against a plain background, cut it out (Photoshop,
  remove.bg, etc.), and export a PNG about 768 px tall with the feet at the bottom edge.
