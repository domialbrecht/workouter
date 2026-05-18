import {nanoid} from 'nanoid'
import type {
    Block,
    SteadyBlock,
    RampBlock,
    IntervalsBlock,
    FreeBlock,
} from '$lib/types/workout'

function steady(
    durationSec: number,
    powerPct: number,
    cadence?: number,
): SteadyBlock {
    return {id: nanoid(), kind: 'steady', durationSec, powerPct, cadence}
}

function ramp(durationSec: number, fromPct: number, toPct: number): RampBlock {
    return {id: nanoid(), kind: 'ramp', durationSec, fromPct, toPct}
}

function intervals(
    repeats: number,
    onSec: number,
    offSec: number,
    onPct: number,
    offPct: number,
): IntervalsBlock {
    return {
        id: nanoid(),
        kind: 'intervals',
        durationSec: (onSec + offSec) * repeats,
        repeats,
        onSec,
        offSec,
        onPct,
        offPct,
    }
}

function free(durationSec: number): FreeBlock {
    return {id: nanoid(), kind: 'free', durationSec}
}

export interface PresetWorkout {
    name: string
    description: string
    blocks: () => Block[]
}

export const presets: PresetWorkout[] = [
    {
        name: 'Sweet Spot 2×20',
        description: '2×20 min at 88-94% FTP with 5 min recovery',
        blocks: () => [
            ramp(600, 0.5, 0.75),
            steady(1200, 0.9),
            steady(300, 0.5),
            steady(1200, 0.92),
            ramp(300, 0.7, 0.4),
        ],
    },
    {
        name: 'VO2max 30/30',
        description: '30s on / 30s off at 120% FTP, 15 repeats',
        blocks: () => [
            ramp(600, 0.5, 0.75),
            steady(300, 0.8),
            intervals(15, 30, 30, 1.2, 0.5),
            ramp(300, 0.6, 0.4),
        ],
    },
    {
        name: 'Threshold 4×8',
        description: '4×8 min at 100% FTP with 4 min recovery',
        blocks: () => [
            ramp(600, 0.5, 0.75),
            steady(480, 1.0),
            steady(240, 0.5),
            steady(480, 1.0),
            steady(240, 0.5),
            steady(480, 1.0),
            steady(240, 0.5),
            steady(480, 1.0),
            ramp(300, 0.6, 0.4),
        ],
    },
    {
        name: 'Endurance 90',
        description: '90 min steady endurance at 65-70% FTP',
        blocks: () => [
            ramp(600, 0.5, 0.65),
            steady(4200, 0.68),
            ramp(600, 0.65, 0.4),
        ],
    },
    {
        name: 'Recovery Spin',
        description: '45 min easy spinning at 50% FTP',
        blocks: () => [
            ramp(300, 0.4, 0.5),
            steady(2100, 0.5),
            ramp(300, 0.5, 0.35),
        ],
    },
    {
        name: 'Over/Under 3×12',
        description: '3×12 min alternating 95%/105% FTP (2min cycles)',
        blocks: () => [
            ramp(600, 0.5, 0.75),
            intervals(6, 60, 60, 1.05, 0.95),
            steady(300, 0.5),
            intervals(6, 60, 60, 1.05, 0.95),
            steady(300, 0.5),
            intervals(6, 60, 60, 1.05, 0.95),
            ramp(300, 0.6, 0.4),
        ],
    },
]
