import {nanoid} from 'nanoid'
import type {
    Block,
    SteadyBlock,
    RampBlock,
    IntervalsBlock,
    FreeBlock,
    HrBlock,
} from '$lib/types/workout'

export function createBlock(kind: Block['kind']): Block {
    const id = nanoid()
    switch (kind) {
        case 'steady':
            return {id, kind: 'steady', durationSec: 300, powerPct: 0.75}
        case 'ramp':
            return {
                id,
                kind: 'ramp',
                durationSec: 300,
                fromPct: 0.5,
                toPct: 0.75,
            }
        case 'intervals':
            return {
                id,
                kind: 'intervals',
                durationSec: 600,
                repeats: 5,
                onSec: 30,
                offSec: 30,
                onPct: 1.2,
                offPct: 0.5,
            }
        case 'free':
            return {id, kind: 'free', durationSec: 300}
        case 'hr':
            return {
                id,
                kind: 'hr',
                durationSec: 300,
                targetType: 'pctMax',
                hrPct: 0.8,
            }
    }
}

export function blockLabel(kind: Block['kind']): string {
    switch (kind) {
        case 'steady':
            return 'Steady'
        case 'ramp':
            return 'Ramp'
        case 'intervals':
            return 'Intervals'
        case 'free':
            return 'Free Ride'
        case 'hr':
            return 'HR Target'
    }
}

export function blockShortcut(kind: Block['kind']): string {
    switch (kind) {
        case 'steady':
            return 'S'
        case 'ramp':
            return 'R'
        case 'intervals':
            return 'I'
        case 'free':
            return 'F'
        case 'hr':
            return 'H'
    }
}
