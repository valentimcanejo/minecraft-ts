import { BlockType, BLOCKS } from '../world/BlockRegistry'
import type { Player } from '../player/Player'

const ICONS: Record<BlockType, string> = {
  [BlockType.Air]:     '🌫',
  [BlockType.Grass]:   '🟩',
  [BlockType.Dirt]:    '🟫',
  [BlockType.Stone]:   '⬜',
  [BlockType.Sand]:    '🟨',
  [BlockType.Wood]:    '🪵',
  [BlockType.Leaves]:  '🍃',
  [BlockType.Bedrock]: '⬛',
}

export class Hotbar {
  private container: HTMLElement
  private slots: HTMLElement[] = []
  private blocks: BlockType[]

  constructor(container: HTMLElement) {
    this.container = container
    this.blocks = [
      BlockType.Grass, BlockType.Dirt, BlockType.Stone,
      BlockType.Sand, BlockType.Wood, BlockType.Leaves,
      BlockType.Bedrock, BlockType.Air, BlockType.Air,
    ]
    this.build()
  }

  private build(): void {
    this.container.innerHTML = ''
    this.slots = []

    for (let i = 0; i < 9; i++) {
      const slot = document.createElement('div')
      slot.className = 'hotbar-slot'
      slot.textContent = ICONS[this.blocks[i]] ?? ''
      slot.title = BLOCKS[this.blocks[i]]?.name ?? ''
      this.container.appendChild(slot)
      this.slots.push(slot)
    }
  }

  update(player: Player): void {
    for (let i = 0; i < this.slots.length; i++) {
      this.slots[i].classList.toggle('active', i === player.hotbarIndex)
    }
  }
}
