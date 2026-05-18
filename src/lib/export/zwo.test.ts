import {describe, it, expect} from 'vitest'
import {workoutToZwo} from './zwo'
import type {
    Workout,
    SteadyBlock,
    RampBlock,
    IntervalsBlock,
    FreeBlock,
    HrBlock,
} from '$lib/types/workout'

function makeWorkout(blocks: any[]): Workout {
    return {
        id: 'test-1',
        name: 'Test Workout',
        description: 'A test',
        author: 'Tester',
        tags: ['test'],
        blocks,
        createdAt: 0,
        updatedAt: 0,
    }
}

describe('workoutToZwo', () => {
    it('exports steady block', () => {
        const xml = workoutToZwo(
            makeWorkout([
                {id: '1', kind: 'steady', durationSec: 300, powerPct: 0.75},
            ]),
        )
        expect(xml).toContain('<SteadyState Duration="300" Power="0.7500"')
        expect(xml).toContain('<name>Test Workout</name>')
        expect(xml).toContain('<author>Tester</author>')
    })

    it('exports ramp block as Warmup when ascending', () => {
        const xml = workoutToZwo(
            makeWorkout([
                {
                    id: '2',
                    kind: 'ramp',
                    durationSec: 600,
                    fromPct: 0.4,
                    toPct: 0.75,
                },
            ]),
        )
        expect(xml).toContain(
            '<Warmup Duration="600" PowerLow="0.4000" PowerHigh="0.7500"',
        )
    })

    it('exports ramp block as Cooldown when descending', () => {
        const xml = workoutToZwo(
            makeWorkout([
                {
                    id: '3',
                    kind: 'ramp',
                    durationSec: 300,
                    fromPct: 0.7,
                    toPct: 0.4,
                },
            ]),
        )
        expect(xml).toContain(
            '<Cooldown Duration="300" PowerLow="0.4000" PowerHigh="0.7000"',
        )
    })

    it('exports intervals block', () => {
        const xml = workoutToZwo(
            makeWorkout([
                {
                    id: '4',
                    kind: 'intervals',
                    durationSec: 300,
                    repeats: 5,
                    onSec: 30,
                    offSec: 30,
                    onPct: 1.2,
                    offPct: 0.5,
                },
            ]),
        )
        expect(xml).toContain(
            '<IntervalsT Repeat="5" OnDuration="30" OffDuration="30" OnPower="1.2000" OffPower="0.5000"',
        )
    })

    it('exports free ride block', () => {
        const xml = workoutToZwo(
            makeWorkout([{id: '5', kind: 'free', durationSec: 600}]),
        )
        expect(xml).toContain('<FreeRide Duration="600" FlatRoad="1"')
    })

    it('exports hr block as steady state', () => {
        const xml = workoutToZwo(
            makeWorkout([
                {
                    id: '6',
                    kind: 'hr',
                    durationSec: 300,
                    targetType: 'pctMax',
                    hrPct: 0.8,
                },
            ]),
        )
        expect(xml).toContain('<SteadyState Duration="300"')
    })

    it('exports cadence when present', () => {
        const xml = workoutToZwo(
            makeWorkout([
                {
                    id: '7',
                    kind: 'steady',
                    durationSec: 300,
                    powerPct: 0.9,
                    cadence: 95,
                },
            ]),
        )
        expect(xml).toContain('Cadence="95"')
    })

    it('escapes XML special characters', () => {
        const workout = makeWorkout([])
        workout.name = 'Test <Workout> & "Fun"'
        const xml = workoutToZwo(workout)
        expect(xml).toContain('Test &lt;Workout&gt; &amp; &quot;Fun&quot;')
    })

    it('has correct structure', () => {
        const xml = workoutToZwo(
            makeWorkout([
                {id: '1', kind: 'steady', durationSec: 300, powerPct: 0.75},
            ]),
        )
        expect(xml).toMatch(/^<workout_file>/)
        expect(xml).toContain('<sportType>bike</sportType>')
        expect(xml).toContain('</workout>')
        expect(xml).toContain('</workout_file>')
    })
})
