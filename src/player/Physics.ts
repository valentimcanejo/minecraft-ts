import * as THREE from 'three'
import type { World } from '../world/World'

const GRAVITY      = -28
const JUMP_FORCE   =  9
const PLAYER_WIDTH = 0.6
const PLAYER_HEIGHT = 1.8
const HALF_W = PLAYER_WIDTH / 2

export class Physics {
  velocity = new THREE.Vector3()
  onGround = false

  update(position: THREE.Vector3, world: World, dt: number): void {
    // Apply gravity
    this.velocity.y += GRAVITY * dt

    // Move and resolve collisions
    this.moveAxis(position, world, 0, this.velocity.x * dt)
    this.moveAxis(position, world, 1, this.velocity.y * dt)
    this.moveAxis(position, world, 2, this.velocity.z * dt)
  }

  jump(): void {
    if (this.onGround) {
      this.velocity.y = JUMP_FORCE
      this.onGround = false
    }
  }

  private moveAxis(position: THREE.Vector3, world: World, axis: 0 | 1 | 2, delta: number): void {
    position.setComponent(axis, position.getComponent(axis) + delta)

    if (this.isColliding(position, world)) {
      position.setComponent(axis, position.getComponent(axis) - delta)

      if (axis === 1) {
        if (delta < 0) this.onGround = true
        this.velocity.y = 0
      } else {
        this.velocity.setComponent(axis, 0)
      }
    } else if (axis === 1 && delta > 0) {
      this.onGround = false
    }
  }

  private isColliding(position: THREE.Vector3, world: World): boolean {
    const minX = Math.floor(position.x - HALF_W)
    const maxX = Math.floor(position.x + HALF_W)
    const minY = Math.floor(position.y)
    const maxY = Math.floor(position.y + PLAYER_HEIGHT)
    const minZ = Math.floor(position.z - HALF_W)
    const maxZ = Math.floor(position.z + HALF_W)

    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        for (let z = minZ; z <= maxZ; z++) {
          if (world.isSolid(x, y, z)) return true
        }
      }
    }
    return false
  }
}
