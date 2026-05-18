import {nanoid} from 'nanoid'
import type {Block, Workout} from '$lib/types/workout'
import {getBlockDuration, getBlockAvgPower} from '$lib/types/workout'

function createEmptyWorkout(): Workout {
    return {
        id: nanoid(),
        name: 'Untitled Workout',
        description: '',
        author: '',
        tags: [],
        blocks: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
    }
}

function cloneWorkout(w: Workout): Workout {
    return JSON.parse(JSON.stringify(w))
}

const MAX_UNDO = 50

class EditorState {
    workout = $state<Workout>(createEmptyWorkout())
    selectedId = $state<string | null>(null)
    clipboard = $state<Block | null>(null)

    private undoStack: string[] = $state([])
    private redoStack: string[] = $state([])
    private skipSnapshot = false

    selectedIndex = $derived(
        this.selectedId
            ? this.workout.blocks.findIndex(b => b.id === this.selectedId)
            : -1,
    )

    selectedBlock = $derived(
        this.selectedId
            ? (this.workout.blocks.find(b => b.id === this.selectedId) ?? null)
            : null,
    )

    totalDuration = $derived(
        this.workout.blocks.reduce((s, b) => s + getBlockDuration(b), 0),
    )

    /** Intensity Factor (normalized power / FTP ... here we use avg power as approximation) */
    intensityFactor = $derived.by(() => {
        const blocks = this.workout.blocks
        if (blocks.length === 0) return 0
        const totalSec = blocks.reduce((s, b) => s + getBlockDuration(b), 0)
        if (totalSec === 0) return 0
        const weightedPower =
            blocks.reduce(
                (s, b) => s + getBlockAvgPower(b) * getBlockDuration(b),
                0,
            ) / totalSec
        return weightedPower
    })

    /** TSS estimate = (sec * IF^2) / 3600 * 100 */
    tss = $derived.by(() => {
        const sec = this.workout.blocks.reduce(
            (s, b) => s + getBlockDuration(b),
            0,
        )
        const ifVal = this.intensityFactor
        return Math.round((sec * ifVal * ifVal) / 36)
    })

    constructor() {}

    private pushUndo() {
        if (this.skipSnapshot) return
        this.undoStack.push(JSON.stringify(this.workout))
        if (this.undoStack.length > MAX_UNDO) this.undoStack.shift()
        this.redoStack = []
    }

    undo() {
        const prev = this.undoStack.pop()
        if (!prev) return
        this.redoStack.push(JSON.stringify(this.workout))
        this.skipSnapshot = true
        this.workout = JSON.parse(prev)
        this.skipSnapshot = false
        // Try to keep selection if block still exists
        if (
            this.selectedId &&
            !this.workout.blocks.find(b => b.id === this.selectedId)
        ) {
            this.selectedId = null
        }
    }

    redo() {
        const next = this.redoStack.pop()
        if (!next) return
        this.undoStack.push(JSON.stringify(this.workout))
        this.skipSnapshot = true
        this.workout = JSON.parse(next)
        this.skipSnapshot = false
        if (
            this.selectedId &&
            !this.workout.blocks.find(b => b.id === this.selectedId)
        ) {
            this.selectedId = null
        }
    }

    addBlock(block: Block, afterIndex?: number) {
        this.pushUndo()
        const idx =
            afterIndex ??
            (this.selectedIndex >= 0
                ? this.selectedIndex + 1
                : this.workout.blocks.length)
        this.workout.blocks.splice(idx, 0, block)
        this.selectedId = block.id
        this.workout.updatedAt = Date.now()
    }

    deleteSelected() {
        if (this.selectedIndex < 0) return
        this.pushUndo()
        const idx = this.selectedIndex
        this.workout.blocks.splice(idx, 1)
        // Select next or previous
        if (this.workout.blocks.length === 0) {
            this.selectedId = null
        } else {
            const newIdx = Math.min(idx, this.workout.blocks.length - 1)
            this.selectedId = this.workout.blocks[newIdx].id
        }
        this.workout.updatedAt = Date.now()
    }

    duplicateSelected() {
        if (!this.selectedBlock) return
        const clone: Block = {
            ...JSON.parse(JSON.stringify(this.selectedBlock)),
            id: nanoid(),
        }
        this.addBlock(clone, this.selectedIndex + 1)
    }

    moveSelected(direction: -1 | 1) {
        const idx = this.selectedIndex
        if (idx < 0) return
        const newIdx = idx + direction
        if (newIdx < 0 || newIdx >= this.workout.blocks.length) return
        this.pushUndo()
        const blocks = this.workout.blocks
        ;[blocks[idx], blocks[newIdx]] = [blocks[newIdx], blocks[idx]]
        this.workout.updatedAt = Date.now()
    }

    selectNext() {
        const blocks = this.workout.blocks
        if (blocks.length === 0) return
        if (this.selectedIndex < 0) {
            this.selectedId = blocks[0].id
        } else {
            const next = Math.min(this.selectedIndex + 1, blocks.length - 1)
            this.selectedId = blocks[next].id
        }
    }

    selectPrev() {
        const blocks = this.workout.blocks
        if (blocks.length === 0) return
        if (this.selectedIndex < 0) {
            this.selectedId = blocks[blocks.length - 1].id
        } else {
            const prev = Math.max(this.selectedIndex - 1, 0)
            this.selectedId = blocks[prev].id
        }
    }

    selectByIndex(idx: number) {
        if (idx >= 0 && idx < this.workout.blocks.length) {
            this.selectedId = this.workout.blocks[idx].id
        }
    }

    updateBlock(id: string, updates: Partial<Block>) {
        this.pushUndo()
        const idx = this.workout.blocks.findIndex(b => b.id === id)
        if (idx < 0) return
        this.workout.blocks[idx] = {
            ...this.workout.blocks[idx],
            ...updates,
        } as Block
        this.workout.updatedAt = Date.now()
    }

    copySelected() {
        if (this.selectedBlock) {
            this.clipboard = JSON.parse(JSON.stringify(this.selectedBlock))
        }
    }

    paste() {
        if (!this.clipboard) return
        const clone: Block = {
            ...JSON.parse(JSON.stringify(this.clipboard)),
            id: nanoid(),
        }
        this.addBlock(clone)
    }

    nudgeDuration(deltaSec: number) {
        if (!this.selectedBlock) return
        const block = this.selectedBlock
        const newDur = Math.max(5, block.durationSec + deltaSec)
        this.updateBlock(block.id, {durationSec: newDur})
    }

    nudgePower(deltaPct: number) {
        if (!this.selectedBlock) return
        const block = this.selectedBlock
        if (block.kind === 'steady') {
            this.updateBlock(block.id, {
                powerPct: Math.max(
                    0.2,
                    Math.min(2.0, block.powerPct + deltaPct),
                ),
            })
        } else if (block.kind === 'ramp') {
            this.updateBlock(block.id, {
                fromPct: Math.max(0.2, Math.min(2.0, block.fromPct + deltaPct)),
                toPct: Math.max(0.2, Math.min(2.0, block.toPct + deltaPct)),
            })
        } else if (block.kind === 'intervals') {
            this.updateBlock(block.id, {
                onPct: Math.max(0.2, Math.min(2.0, block.onPct + deltaPct)),
            })
        }
    }

    loadWorkout(w: Workout) {
        this.pushUndo()
        this.workout = cloneWorkout(w)
        this.selectedId = null
    }

    newWorkout() {
        this.pushUndo()
        this.workout = createEmptyWorkout()
        this.selectedId = null
    }

    setBlocks(blocks: Block[]) {
        this.pushUndo()
        this.workout.blocks = blocks
        this.workout.updatedAt = Date.now()
        if (this.selectedId && !blocks.find(b => b.id === this.selectedId)) {
            this.selectedId = blocks.length > 0 ? blocks[0].id : null
        }
    }
}

export const editor = new EditorState()
