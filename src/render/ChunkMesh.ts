import * as THREE from 'three'
import { Chunk, CHUNK_SIZE, CHUNK_HEIGHT } from '../world/Chunk'
import { BlockType, BLOCKS } from '../world/BlockRegistry'
import type { World } from '../world/World'

// Face directions: +X, -X, +Y, -Y, +Z, -Z
const FACES = [
  { dir: [1, 0, 0],  corners: [[1,0,0],[1,1,0],[1,1,1],[1,0,1]], uv: 'side'   },
  { dir: [-1, 0, 0], corners: [[0,0,1],[0,1,1],[0,1,0],[0,0,0]], uv: 'side'   },
  { dir: [0, 1, 0],  corners: [[0,1,1],[1,1,1],[1,1,0],[0,1,0]], uv: 'top'    },
  { dir: [0,-1, 0],  corners: [[0,0,0],[1,0,0],[1,0,1],[0,0,1]], uv: 'bottom' },
  { dir: [0, 0, 1],  corners: [[1,0,1],[1,1,1],[0,1,1],[0,0,1]], uv: 'side'   },
  { dir: [0, 0,-1],  corners: [[0,0,0],[0,1,0],[1,1,0],[1,0,0]], uv: 'side'   },
] as const

// Texture atlas: 4 columns x 4 rows
const ATLAS_COLS = 4
const ATLAS_ROWS = 4
const U = 1 / ATLAS_COLS
const V = 1 / ATLAS_ROWS

type UVFace = 'top' | 'bottom' | 'side'

function getUV(block: BlockType, face: UVFace): [number, number] {
  const def = BLOCKS[block]
  if (face === 'top') return def.topUV
  if (face === 'bottom') return def.bottomUV
  return def.sideUV
}

export function buildChunkMesh(chunk: Chunk, world: World): THREE.BufferGeometry {
  const positions: number[] = []
  const normals: number[]   = []
  const uvs: number[]       = []
  const indices: number[]   = []

  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      for (let y = 0; y < CHUNK_HEIGHT; y++) {
        const block = chunk.getBlock(lx, y, lz)
        if (block === BlockType.Air) continue

        const wx = chunk.worldX + lx
        const wz = chunk.worldZ + lz

        for (const face of FACES) {
          const nx = wx + face.dir[0]
          const ny = y  + face.dir[1]
          const nz = wz + face.dir[2]

          // Skip face if neighbor is solid
          if (world.isSolid(nx, ny, nz)) continue

          const [uvCol, uvRow] = getUV(block, face.uv)
          const u0 = uvCol * U
          const v0 = 1 - (uvRow + 1) * V
          const u1 = u0 + U
          const v1 = v0 + V

          const baseIndex = positions.length / 3

          for (const [cx, cy, cz] of face.corners) {
            positions.push(lx + cx, y + cy, lz + cz)
            normals.push(...face.dir)
          }

          // UV order: bottom-left, bottom-right, top-right, top-left
          uvs.push(u0, v0, u1, v0, u1, v1, u0, v1)

          // Two triangles per face
          indices.push(
            baseIndex, baseIndex + 1, baseIndex + 2,
            baseIndex, baseIndex + 2, baseIndex + 3,
          )
        }
      }
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('normal',   new THREE.Float32BufferAttribute(normals, 3))
  geo.setAttribute('uv',       new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  return geo
}
