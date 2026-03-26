import * as THREE from 'three'


const ATLAS_COLS = 4
const ATLAS_ROWS = 4
const TILE = 16  // pixels per tile

/**
 * Generates a procedural texture atlas using canvas.
 * Each tile is a solid color with a subtle grid overlay.
 * Replace with a real spritesheet later.
 */
export function createAtlasMaterial(): THREE.MeshLambertMaterial {
  const W = ATLAS_COLS * TILE
  const H = ATLAS_ROWS * TILE

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, W, H)

  // Grass side (col 2, row 0)
  drawTile(ctx, 2, 0, 0x4a7c3f, true, 0x8b5e3c)
  // Wood top (col 1, row 1) — same as side for simplicity, override top later
  // Grass top (greener)
  drawTile(ctx, 0, 0, 0x5a9c4f, false)
  // Dirt / grass bottom
  drawTile(ctx, 1, 0, 0x8b5e3c, false)
  // Stone
  drawTile(ctx, 3, 0, 0x888888, false)
  // Sand
  drawTile(ctx, 0, 1, 0xd4c07a, false)
  // Wood side (rings)
  drawTile(ctx, 2, 1, 0x6b4c2a, false)
  // Wood top
  drawTile(ctx, 1, 1, 0x7a5c35, false)
  // Leaves
  drawTile(ctx, 3, 1, 0x2d6e1e, false)
  // Bedrock
  drawTile(ctx, 0, 2, 0x333333, false)

  const texture = new THREE.CanvasTexture(canvas)
  texture.magFilter = THREE.NearestFilter
  texture.minFilter = THREE.NearestFilter

  return new THREE.MeshLambertMaterial({
    map: texture,
    side: THREE.FrontSide,
  })
}

function drawTile(
  ctx: CanvasRenderingContext2D,
  col: number,
  row: number,
  color: number,
  hasDirtBottom = false,
  bottomColor?: number,
): void {
  const x = col * TILE
  const y = row * TILE

  ctx.fillStyle = hexColor(color)
  ctx.fillRect(x, y, TILE, TILE)

  if (hasDirtBottom && bottomColor !== undefined) {
    ctx.fillStyle = hexColor(bottomColor)
    ctx.fillRect(x, y + TILE * 0.6, TILE, TILE * 0.4)
  }

  // Subtle noise overlay
  for (let i = 0; i < 12; i++) {
    const px = x + Math.floor(Math.random() * TILE)
    const py = y + Math.floor(Math.random() * TILE)
    ctx.fillStyle = 'rgba(0,0,0,0.1)'
    ctx.fillRect(px, py, 2, 2)
  }
}

function hexColor(n: number): string {
  return '#' + n.toString(16).padStart(6, '0')
}
