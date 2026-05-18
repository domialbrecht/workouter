import type {nanoid} from 'nanoid'

export type BlockKind = 'steady' | 'ramp' | 'intervals' | 'free' | 'hr'

export interface BlockBase {
    id: string
    kind: BlockKind
    durationSec: number
    cadence?: number
}

export interface SteadyBlock extends BlockBase {
    kind: 'steady'
    powerPct: number // % of FTP (e.g. 0.75 = 75%)
}

export interface RampBlock extends BlockBase {
    kind: 'ramp'
    fromPct: number
    toPct: number
}

export interface IntervalsBlock extends BlockBase {
    kind: 'intervals'
    repeats: number
    onSec: number
    offSec: number
    onPct: number
    offPct: number
}

export interface FreeBlock extends BlockBase {
    kind: 'free'
}

export interface HrBlock extends BlockBase {
    kind: 'hr'
    targetType: 'pctMax' | 'pctLthr'
    hrPct: number // single target e.g. 0.85
}

export type Block =
    | SteadyBlock
    | RampBlock
    | IntervalsBlock
    | FreeBlock
    | HrBlock

export interface Workout {
    id: string
    name: string
    description: string
    author: string
    tags: string[]
    blocks: Block[]
    createdAt: number
    updatedAt: number
}

export interface AthleteProfile {
    ftpWatts: number
    hrMax: number
    lthr: number
    weightKg: number
    units: 'metric' | 'imperial'
}

/** Get total duration in seconds for a block */
export function getBlockDuration(block: Block): number {
    if (block.kind === 'intervals') {
        return (block.onSec + block.offSec) * block.repeats
    }
    return block.durationSec
}

/** Get the average power % for a block (used for TSS estimation) */
export function getBlockAvgPower(block: Block): number {
    switch (block.kind) {
        case 'steady':
            return block.powerPct
        case 'ramp':
            return (block.fromPct + block.toPct) / 2
        case 'intervals':
            return (
                (block.onPct * block.onSec + block.offPct * block.offSec) /
                (block.onSec + block.offSec)
            )
        case 'free':
            return 0.5 // estimate
        case 'hr':
            return 0.7 // rough estimate
    }
}

/** Map power % to Coggan zone (1-7) */
export function powerToZone(pct: number): number {
    if (pct < 0.56) return 1
    if (pct < 0.76) return 2
    if (pct < 0.91) return 3
    if (pct < 1.06) return 4
    if (pct < 1.21) return 5
    if (pct < 1.51) return 6
    return 7
}
