import * as THREE from 'three'
import { Chunk, CHUNK_SIZE, CHUNK_HEIGHT } from './Chunk'
import { WorldGen } from './WorldGen'
import { BlockType, isSolid } from './BlockRegistry'
import { buildChunkMesh } from '../render/ChunkMesh'

const RENDER_DISTANCE = 6  // chunks in each direction

export class World {
  private chunks = new Map<string, Chunk>()
  private meshes = new Map<string, THREE.Mesh>()
  private scene: THREE.Scene
  private material: THREE.Material
  private gen: WorldGen

  constructor(scene: THREE.Scene, material: THREE.Material) {
    this.scene = scene
    this.material = material
    this.gen = new WorldGen(42)
  }

  private key(cx: number, cz: number): string {
    return `${cx},${cz}`
  }

  getChunk(cx: number, cz: number): Chunk | undefined {
    return this.chunks.get(this.key(cx, cz))
  }

  private loadChunk(cx: number, cz: number): Chunk {
    const k = this.key(cx, cz)
    let chunk = this.chunks.get(k)
    if (!chunk) {
      chunk = new Chunk(cx, cz)
      this.gen.generate(chunk)
      this.chunks.set(k, chunk)
    }
    return chunk
  }

  /** Update which chunks are loaded based on player position */
  update(playerX: number, playerZ: number): void {
    const pcx = Math.floor(playerX / CHUNK_SIZE)
    const pcz = Math.floor(playerZ / CHUNK_SIZE)

    const needed = new Set<string>()

    for (let dx = -RENDER_DISTANCE; dx <= RENDER_DISTANCE; dx++) {
      for (let dz = -RENDER_DISTANCE; dz <= RENDER_DISTANCE; dz++) {
        if (dx * dx + dz * dz > RENDER_DISTANCE * RENDER_DISTANCE) continue
        const cx = pcx + dx
        const cz = pcz + dz
        const k = this.key(cx, cz)
        needed.add(k)

        if (!this.chunks.has(k)) {
          this.loadChunk(cx, cz)
          this.rebuildMesh(cx, cz)
        }
      }
    }

    // Unload distant chunks
    for (const [k, mesh] of this.meshes) {
      if (!needed.has(k)) {
        this.scene.remove(mesh)
        mesh.geometry.dispose()
        this.meshes.delete(k)
      }
    }
    for (const k of this.chunks.keys()) {
      if (!needed.has(k)) {
        this.chunks.delete(k)
      }
    }
  }

  rebuildMesh(cx: number, cz: number): void {
    const chunk = this.chunks.get(this.key(cx, cz))
    if (!chunk) return

    const old = this.meshes.get(this.key(cx, cz))
    if (old) {
      this.scene.remove(old)
      old.geometry.dispose()
    }

    const geo = buildChunkMesh(chunk, this)
    if (geo.getAttribute('position').count === 0) {
      this.meshes.delete(this.key(cx, cz))
      return
    }

    const mesh = new THREE.Mesh(geo, this.material)
    mesh.position.set(chunk.worldX, 0, chunk.worldZ)
    this.scene.add(mesh)
    this.meshes.set(this.key(cx, cz), mesh)
  }

  /** Get block type at world coordinates */
  getBlock(wx: number, wy: number, wz: number): BlockType {
    if (wy < 0 || wy >= CHUNK_HEIGHT) return BlockType.Air
    const cx = Math.floor(wx / CHUNK_SIZE)
    const cz = Math.floor(wz / CHUNK_SIZE)
    const chunk = this.chunks.get(this.key(cx, cz))
    if (!chunk) return BlockType.Air
    const lx = ((wx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE
    const lz = ((wz % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE
    return chunk.getBlock(lx, wy, lz)
  }

  setBlock(wx: number, wy: number, wz: number, type: BlockType): void {
    if (wy < 0 || wy >= CHUNK_HEIGHT) return
    const cx = Math.floor(wx / CHUNK_SIZE)
    const cz = Math.floor(wz / CHUNK_SIZE)
    const chunk = this.chunks.get(this.key(cx, cz))
    if (!chunk) return
    const lx = ((wx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE
    const lz = ((wz % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE
    chunk.setBlock(lx, wy, lz, type)
    this.rebuildMesh(cx, cz)

    // Rebuild neighbors if on chunk border
    if (lx === 0) this.rebuildMesh(cx - 1, cz)
    if (lx === CHUNK_SIZE - 1) this.rebuildMesh(cx + 1, cz)
    if (lz === 0) this.rebuildMesh(cx, cz - 1)
    if (lz === CHUNK_SIZE - 1) this.rebuildMesh(cx, cz + 1)
  }

  isSolid(wx: number, wy: number, wz: number): boolean {
    return isSolid(this.getBlock(wx, wy, wz))
  }

  /** Surface height at world XZ (used to spawn player) */
  getSurfaceHeight(wx: number, wz: number): number {
    return this.gen.getHeight(wx, wz)
  }
}
