import { createNoise2D } from 'simplex-noise'
import { Chunk, CHUNK_SIZE, CHUNK_HEIGHT } from './Chunk'
import { BlockType } from './BlockRegistry'

const WATER_LEVEL = 40
const BASE_HEIGHT = 45
const HEIGHT_AMPLITUDE = 30

export class WorldGen {
  private noise2D: ReturnType<typeof createNoise2D>
  private noise2D2: ReturnType<typeof createNoise2D>

  constructor(seed?: number) {
    // simplex-noise v4 takes an optional random function — we seed it manually
    const rng = seed !== undefined ? mulberry32(seed) : Math.random
    this.noise2D = createNoise2D(rng)
    const rng2 = seed !== undefined ? mulberry32(seed + 1) : Math.random
    this.noise2D2 = createNoise2D(rng2)
  }

  generate(chunk: Chunk): void {
    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        const wx = chunk.worldX + lx
        const wz = chunk.worldZ + lz

        const height = this.getHeight(wx, wz)

        for (let y = 0; y < CHUNK_HEIGHT; y++) {
          const block = this.getBlock(y, height)
          chunk.setBlock(lx, y, lz, block)
        }

        // Trees (simple)
        if (height > WATER_LEVEL + 2) {
          this.maybePlaceTree(chunk, lx, height, lz)
        }
      }
    }
  }

  getHeight(wx: number, wz: number): number {
    const scale1 = 0.008
    const scale2 = 0.04

    const n1 = this.noise2D(wx * scale1, wz * scale1) // coarse terrain
    const n2 = this.noise2D2(wx * scale2, wz * scale2) * 0.3 // detail

    const n = (n1 + n2) * 0.5 + 0.5 // normalize to [0,1]
    return Math.floor(BASE_HEIGHT + n * HEIGHT_AMPLITUDE)
  }

  private getBlock(y: number, surfaceHeight: number): BlockType {
    if (y === 0) return BlockType.Bedrock
    if (y > surfaceHeight) return BlockType.Air
    if (y === surfaceHeight) {
      return surfaceHeight <= WATER_LEVEL ? BlockType.Sand : BlockType.Grass
    }
    if (y >= surfaceHeight - 3) {
      return surfaceHeight <= WATER_LEVEL ? BlockType.Sand : BlockType.Dirt
    }
    return BlockType.Stone
  }

  private maybePlaceTree(chunk: Chunk, lx: number, surfaceY: number, lz: number): void {
    // Only place trees away from chunk edges (keeps it simple — no cross-chunk trees)
    if (lx < 2 || lx > CHUNK_SIZE - 3 || lz < 2 || lz > CHUNK_SIZE - 3) return

    // Use noise as a deterministic "random" for tree placement
    const wx = chunk.worldX + lx
    const wz = chunk.worldZ + lz
    const treeNoise = this.noise2D(wx * 0.3, wz * 0.3)
    if (treeNoise < 0.85) return

    const trunkHeight = 4
    const base = surfaceY + 1

    // Trunk
    for (let y = base; y < base + trunkHeight; y++) {
      chunk.setBlock(lx, y, lz, BlockType.Wood)
    }

    // Leaves — 3x3 layers
    for (let y = base + trunkHeight - 1; y <= base + trunkHeight + 1; y++) {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (chunk.getBlock(lx + dx, y, lz + dz) === BlockType.Air) {
            chunk.setBlock(lx + dx, y, lz + dz, BlockType.Leaves)
          }
        }
      }
    }
    // Top leaf
    chunk.setBlock(lx, base + trunkHeight + 2, lz, BlockType.Leaves)
  }
}

function mulberry32(seed: number): () => number {
  return function () {
    seed |= 0
    seed = seed + 0x6d2b79f5 | 0
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}
