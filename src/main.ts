import * as THREE from 'three'
import { World } from './world/World'
import { Player } from './player/Player'
import { Keyboard } from './input/Keyboard'
import { Mouse } from './input/Mouse'
import { Hotbar } from './ui/Hotbar'
import { createAtlasMaterial } from './render/TextureAtlas'

// ─── Renderer ────────────────────────────────────────────────────────────────
const renderer = new THREE.WebGLRenderer({ antialias: false })
renderer.setPixelRatio(window.devicePixelRatio)
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.shadowMap.enabled = false
document.body.insertBefore(renderer.domElement, document.body.firstChild)

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

// ─── Scene ───────────────────────────────────────────────────────────────────
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x87ceeb)  // sky blue
scene.fog = new THREE.Fog(0x87ceeb, 80, 150)

// Lighting
const ambient = new THREE.AmbientLight(0xffffff, 0.6)
scene.add(ambient)
const sun = new THREE.DirectionalLight(0xffffff, 1.0)
sun.position.set(100, 150, 80)
scene.add(sun)

// ─── Camera ──────────────────────────────────────────────────────────────────
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 200)

// ─── World ───────────────────────────────────────────────────────────────────
const material = createAtlasMaterial()
const world = new World(scene, material)

// Pre-generate chunks around spawn so we can find surface height
world.update(0, 0)

const spawnY = world.getSurfaceHeight(0, 0) + 2
const player = new Player(0, spawnY, 0)

// ─── Input ───────────────────────────────────────────────────────────────────
const keyboard = new Keyboard()
const mouse = new Mouse(renderer.domElement)

// ─── UI ──────────────────────────────────────────────────────────────────────
const hotbarEl = document.getElementById('hotbar')!
const hotbar = new Hotbar(hotbarEl)

const crosshair = document.getElementById('crosshair')!
const overlay = document.getElementById('overlay')!

overlay.addEventListener('click', () => {
  mouse.requestLock()
})

document.addEventListener('pointerlockchange', () => {
  if (mouse.locked) {
    overlay.classList.add('hidden')
    crosshair.style.display = 'block'
  } else {
    overlay.classList.remove('hidden')
    crosshair.style.display = 'none'
  }
})

// Prevent right-click context menu in game
renderer.domElement.addEventListener('contextmenu', e => e.preventDefault())

// Scroll wheel for hotbar
window.addEventListener('wheel', (e) => {
  if (!mouse.locked) return
  player.hotbarIndex = ((player.hotbarIndex + (e.deltaY > 0 ? 1 : -1)) + 9) % 9
})

// ─── Game loop ───────────────────────────────────────────────────────────────
let lastTime = performance.now()

function loop(): void {
  requestAnimationFrame(loop)

  const now = performance.now()
  const dt  = Math.min((now - lastTime) / 1000, 0.05)  // cap at 50ms to avoid spiral
  lastTime  = now

  if (mouse.locked) {
    player.update(dt, keyboard, mouse, world)
    world.update(player.position.x, player.position.z)
  }

  player.applyToCamera(camera)
  hotbar.update(player)
  renderer.render(scene, camera)
}

loop()
