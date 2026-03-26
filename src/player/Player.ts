import * as THREE from 'three'
import type { World } from '../world/World'
import type { Keyboard } from '../input/Keyboard'
import type { Mouse } from '../input/Mouse'
import { Physics } from './Physics'
import { BlockType } from '../world/BlockRegistry'

const MOVE_SPEED    = 5
const SPRINT_MULT   = 1.6
const MOUSE_SENS    = 0.002
const REACH         = 6
const RAY_STEPS     = 64

export class Player {
  position = new THREE.Vector3()
  yaw   = 0  // radians, horizontal rotation
  pitch = 0  // radians, vertical rotation

  private physics = new Physics()
  private hotbar: BlockType[] = [
    BlockType.Grass, BlockType.Dirt, BlockType.Stone,
    BlockType.Sand, BlockType.Wood, BlockType.Leaves,
    BlockType.Bedrock, BlockType.Air, BlockType.Air,
  ]
  hotbarIndex = 0

  constructor(spawnX: number, spawnY: number, spawnZ: number) {
    this.position.set(spawnX, spawnY, spawnZ)
  }

  get selectedBlock(): BlockType {
    return this.hotbar[this.hotbarIndex]
  }

  update(dt: number, keyboard: Keyboard, mouse: Mouse, world: World): void {
    this.handleLook(mouse)
    this.handleMove(dt, keyboard)
    this.physics.update(this.position, world, dt)
    this.handleBlockInteraction(mouse, world)
    this.handleHotbar(keyboard)
    mouse.flush()
  }

  private handleLook(mouse: Mouse): void {
    this.yaw   -= mouse.dx * MOUSE_SENS
    this.pitch -= mouse.dy * MOUSE_SENS
    this.pitch = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, this.pitch))
  }

  private handleMove(_dt: number, keyboard: Keyboard): void {
    const sprint = keyboard.isDown('ShiftLeft')
    const speed  = MOVE_SPEED * (sprint ? SPRINT_MULT : 1)

    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw))
    const right   = new THREE.Vector3( Math.cos(this.yaw), 0, -Math.sin(this.yaw))

    const move = new THREE.Vector3()
    if (keyboard.isDown('KeyW')) move.addScaledVector(forward,  1)
    if (keyboard.isDown('KeyS')) move.addScaledVector(forward, -1)
    if (keyboard.isDown('KeyA')) move.addScaledVector(right,   -1)
    if (keyboard.isDown('KeyD')) move.addScaledVector(right,    1)

    if (move.lengthSq() > 0) move.normalize().multiplyScalar(speed)

    this.physics.velocity.x = move.x
    this.physics.velocity.z = move.z

    if (keyboard.isDown('Space')) this.physics.jump()
  }

  private handleHotbar(keyboard: Keyboard): void {
    const digits = ['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9']
    for (let i = 0; i < digits.length; i++) {
      if (keyboard.isDown(digits[i])) {
        this.hotbarIndex = i
      }
    }
  }

  private handleBlockInteraction(mouse: Mouse, world: World): void {
    const hit = this.raycast(world)
    if (!hit) return

    if (mouse.leftClick) {
      world.setBlock(hit.bx, hit.by, hit.bz, BlockType.Air)
    } else if (mouse.rightClick && this.selectedBlock !== BlockType.Air) {
      world.setBlock(hit.px, hit.py, hit.pz, this.selectedBlock)
    }
  }

  /** DDA raycast returning hit block and the previous (placement) position */
  raycast(world: World): { bx: number; by: number; bz: number; px: number; py: number; pz: number } | null {
    const dir = new THREE.Vector3(
      Math.cos(this.pitch) * -Math.sin(this.yaw),
      Math.sin(this.pitch),
      Math.cos(this.pitch) * -Math.cos(this.yaw),
    ).normalize()

    const eyeY = this.position.y + 1.6
    let x = this.position.x
    let y = eyeY
    let z = this.position.z

    const step = REACH / RAY_STEPS
    let px = Math.floor(x), py = Math.floor(y), pz = Math.floor(z)

    for (let i = 0; i < RAY_STEPS; i++) {
      x += dir.x * step
      y += dir.y * step
      z += dir.z * step

      const bx = Math.floor(x)
      const by = Math.floor(y)
      const bz = Math.floor(z)

      if (world.isSolid(bx, by, bz)) {
        return { bx, by, bz, px, py, pz }
      }

      px = bx; py = by; pz = bz
    }

    return null
  }

  /** Apply position and rotation to a Three.js camera */
  applyToCamera(camera: THREE.Camera): void {
    camera.position.set(this.position.x, this.position.y + 1.6, this.position.z)
    camera.rotation.order = 'YXZ'
    camera.rotation.y = this.yaw
    camera.rotation.x = this.pitch
  }

  get onGround(): boolean { return this.physics.onGround }
}
