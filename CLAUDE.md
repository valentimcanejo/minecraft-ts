# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # start dev server at http://localhost:3000
npm run build    # type-check + bundle to dist/
npx tsc --noEmit # type-check only (no output)
```

## Architecture

Browser-based Minecraft clone using Three.js + TypeScript, bundled with Vite.

### World / chunk system
- `World` manages a map of `Chunk` objects keyed by `"cx,cz"` (chunk coordinates)
- Each `Chunk` is 16×128×16 blocks stored as a flat `Uint8Array`
- `WorldGen` uses two `simplex-noise` 2D noise functions for terrain height; trees are placed deterministically from noise
- `World.update(px, pz)` loads/unloads chunks within `RENDER_DISTANCE` (circular) and calls `rebuildMesh` for new chunks
- When a block is edited on a chunk border, neighboring chunks are also rebuilt

### Rendering
- `ChunkMesh.buildChunkMesh` generates a `BufferGeometry` with only exposed faces (face culling via neighbor solid check)
- Six face directions each emit 4 vertices + 2 triangles; UVs come from the texture atlas
- `TextureAtlas` generates a procedural 64×64 canvas texture (4×4 tile grid, 16px per tile); replace with real spritesheet by swapping the `CanvasTexture` for a `TextureLoader`
- One `MeshLambertMaterial` is shared across all chunk meshes

### Player / Physics
- `Player` holds position, yaw, pitch, and a `Physics` instance
- `Physics.update` applies gravity and resolves AABB collisions axis-by-axis (X → Y → Z)
- Player size: 0.6 wide × 1.8 tall; eye height is +1.6 from feet
- Raycasting is DDA-style: 64 steps × (6/64) units along the look vector
- `player.applyToCamera(camera)` sets `rotation.order = 'YXZ'` — do not change this

### Input
- `Keyboard` tracks held keys via a `Set<string>` using `KeyboardEvent.code`
- `Mouse` requires Pointer Lock; `mouse.flush()` must be called at end of each frame (done in `Player.update`)
- Scroll wheel hotbar cycling is handled in `main.ts`

### UI
- All UI is plain HTML/CSS in `index.html`; the overlay/crosshair visibility is toggled on `pointerlockchange`
- `Hotbar` reads `player.hotbarIndex` and updates `.active` class on slots

### Block types
`BlockType` is a `const enum` — values are inlined at compile time. `BLOCKS` registry maps each type to UV coordinates, solid flag, and a fallback color. The atlas UV layout is: column = block category, row = atlas row, each tile is `(col/4, row/4)` in UV space.
