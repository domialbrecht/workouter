import {nanoid} from 'nanoid'
import type {Block, Workout} from '$lib/types/workout'

export function parseZwo(xml: string): Workout | null {
    try {
        const parser = new DOMParser()
        const doc = parser.parseFromString(xml, 'application/xml')
        const root = doc.querySelector('workout_file')
        if (!root) return null

        const name =
            root.querySelector('name')?.textContent || 'Imported Workout'
        const description = root.querySelector('description')?.textContent || ''
        const author = root.querySelector('author')?.textContent || ''

        const workoutEl = root.querySelector('workout')
        if (!workoutEl) return null

        const blocks: Block[] = []

        for (const child of workoutEl.children) {
            const tag = child.tagName
            const duration = parseFloat(child.getAttribute('Duration') || '0')

            switch (tag) {
                case 'SteadyState': {
                    const power = parseFloat(
                        child.getAttribute('Power') || '0.5',
                    )
                    const cadence = child.getAttribute('Cadence')
                    blocks.push({
                        id: nanoid(),
                        kind: 'steady',
                        durationSec: duration,
                        powerPct: power,
                        ...(cadence ? {cadence: parseInt(cadence)} : {}),
                    })
                    break
                }
                case 'Warmup':
                case 'Cooldown':
                case 'Ramp': {
                    const low = parseFloat(
                        child.getAttribute('PowerLow') || '0.4',
                    )
                    const high = parseFloat(
                        child.getAttribute('PowerHigh') || '0.75',
                    )
                    const fromPct = tag === 'Cooldown' ? high : low
                    const toPct = tag === 'Cooldown' ? low : high
                    blocks.push({
                        id: nanoid(),
                        kind: 'ramp',
                        durationSec: duration,
                        fromPct,
                        toPct,
                    })
                    break
                }
                case 'IntervalsT': {
                    const repeats = parseInt(
                        child.getAttribute('Repeat') || '1',
                    )
                    const onDur = parseFloat(
                        child.getAttribute('OnDuration') || '30',
                    )
                    const offDur = parseFloat(
                        child.getAttribute('OffDuration') || '30',
                    )
                    const onPower = parseFloat(
                        child.getAttribute('OnPower') || '1.0',
                    )
                    const offPower = parseFloat(
                        child.getAttribute('OffPower') || '0.5',
                    )
                    blocks.push({
                        id: nanoid(),
                        kind: 'intervals',
                        durationSec: (onDur + offDur) * repeats,
                        repeats,
                        onSec: onDur,
                        offSec: offDur,
                        onPct: onPower,
                        offPct: offPower,
                    })
                    break
                }
                case 'FreeRide': {
                    blocks.push({
                        id: nanoid(),
                        kind: 'free',
                        durationSec: duration,
                    })
                    break
                }
            }
        }

        return {
            id: nanoid(),
            name,
            description,
            author,
            tags: [],
            blocks,
            createdAt: Date.now(),
            updatedAt: Date.now(),
        }
    } catch {
        return null
    }
}
