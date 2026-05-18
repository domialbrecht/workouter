import type {Block, Workout} from '$lib/types/workout'

function escapeXml(str: string): string {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
}

function blockToXml(block: Block): string {
    switch (block.kind) {
        case 'steady':
            return `        <SteadyState Duration="${block.durationSec}" Power="${block.powerPct.toFixed(4)}"${block.cadence ? ` Cadence="${block.cadence}"` : ''} />`
        case 'ramp': {
            // Determine if it's a warmup (ascending) or cooldown (descending) or generic ramp
            const tag =
                block.fromPct < block.toPct
                    ? 'Warmup'
                    : block.fromPct > block.toPct
                      ? 'Cooldown'
                      : 'Ramp'
            return `        <${tag} Duration="${block.durationSec}" PowerLow="${Math.min(block.fromPct, block.toPct).toFixed(4)}" PowerHigh="${Math.max(block.fromPct, block.toPct).toFixed(4)}"${block.cadence ? ` Cadence="${block.cadence}"` : ''} />`
        }
        case 'intervals':
            return `        <IntervalsT Repeat="${block.repeats}" OnDuration="${block.onSec}" OffDuration="${block.offSec}" OnPower="${block.onPct.toFixed(4)}" OffPower="${block.offPct.toFixed(4)}"${block.cadence ? ` Cadence="${block.cadence}"` : ''} />`
        case 'free':
            return `        <FreeRide Duration="${block.durationSec}" FlatRoad="1" />`
        case 'hr':
            // ZWO supports SteadyState with heart rate zones; approximate as steady at the HR %
            return `        <SteadyState Duration="${block.durationSec}" Power="0.5000" show_avg="1" />`
    }
}

export function workoutToZwo(workout: Workout): string {
    const lines: string[] = [
        '<workout_file>',
        `    <author>${escapeXml(workout.author || 'Workouter')}</author>`,
        `    <name>${escapeXml(workout.name)}</name>`,
        `    <description>${escapeXml(workout.description)}</description>`,
        '    <sportType>bike</sportType>',
        `    <tags>${workout.tags.map(t => `<tag name="${escapeXml(t)}"/>`).join('')}</tags>`,
        '    <workout>',
    ]

    for (const block of workout.blocks) {
        lines.push(blockToXml(block))
    }

    lines.push('    </workout>')
    lines.push('</workout_file>')
    return lines.join('\n')
}

export function downloadZwo(workout: Workout): void {
    const xml = workoutToZwo(workout)
    const blob = new Blob([xml], {type: 'application/xml'})
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${workout.name.replace(/[^a-zA-Z0-9_-]/g, '_')}.zwo`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
}
