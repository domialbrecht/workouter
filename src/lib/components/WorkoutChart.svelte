<script lang="ts">
    import {editor} from '$lib/state/editor.svelte'
    import {athlete} from '$lib/state/athlete.svelte'
    import type {Block} from '$lib/types/workout'
    import {getBlockDuration, powerToZone} from '$lib/types/workout'
    import {formatDuration} from '$lib/utils'

    const WIDTH = 1000
    const HEIGHT = 200
    const PADDING_TOP = 20
    const PADDING_BOTTOM = 30
    const MAX_PCT = 1.5

    const zoneColors = [
        '', // 0 unused
        'var(--color-zone-1)',
        'var(--color-zone-2)',
        'var(--color-zone-3)',
        'var(--color-zone-4)',
        'var(--color-zone-5)',
        'var(--color-zone-6)',
        'var(--color-zone-7)',
    ]

    function pctToY(pct: number): number {
        const chartHeight = HEIGHT - PADDING_TOP - PADDING_BOTTOM
        const clampedPct = Math.min(pct, MAX_PCT)
        return PADDING_TOP + chartHeight * (1 - clampedPct / MAX_PCT)
    }

    interface ChartSegment {
        x: number
        width: number
        block: Block
        path: string
        fill: string
        selected: boolean
    }

    let segments = $derived.by((): ChartSegment[] => {
        const blocks = editor.workout.blocks
        const totalSec = blocks.reduce((s, b) => s + getBlockDuration(b), 0)
        if (totalSec === 0) return []

        const result: ChartSegment[] = []
        let x = 0

        for (const block of blocks) {
            const dur = getBlockDuration(block)
            const w = (dur / totalSec) * WIDTH
            const baseY = HEIGHT - PADDING_BOTTOM
            const selected = block.id === editor.selectedId

            let path = ''
            let pctForZone = 0.5

            switch (block.kind) {
                case 'steady': {
                    const y = pctToY(block.powerPct)
                    path = `M ${x},${baseY} L ${x},${y} L ${x + w},${y} L ${x + w},${baseY} Z`
                    pctForZone = block.powerPct
                    break
                }
                case 'ramp': {
                    const yFrom = pctToY(block.fromPct)
                    const yTo = pctToY(block.toPct)
                    path = `M ${x},${baseY} L ${x},${yFrom} L ${x + w},${yTo} L ${x + w},${baseY} Z`
                    pctForZone = (block.fromPct + block.toPct) / 2
                    break
                }
                case 'intervals': {
                    const segW = w / block.repeats
                    const onFrac = block.onSec / (block.onSec + block.offSec)
                    let subPath = ''
                    for (let r = 0; r < block.repeats; r++) {
                        const sx = x + r * segW
                        const onW = segW * onFrac
                        const offW = segW * (1 - onFrac)
                        const yOn = pctToY(block.onPct)
                        const yOff = pctToY(block.offPct)
                        subPath += `M ${sx},${baseY} L ${sx},${yOn} L ${sx + onW},${yOn} L ${sx + onW},${yOff} L ${sx + onW + offW},${yOff} L ${sx + onW + offW},${baseY} Z `
                    }
                    path = subPath
                    pctForZone = block.onPct
                    break
                }
                case 'free': {
                    const y = pctToY(0.5)
                    path = `M ${x},${baseY} L ${x},${y} L ${x + w},${y} L ${x + w},${baseY} Z`
                    pctForZone = 0.5
                    break
                }
                case 'hr': {
                    const y = pctToY(0.7)
                    path = `M ${x},${baseY} L ${x},${y} L ${x + w},${y} L ${x + w},${baseY} Z`
                    pctForZone = 0.7
                    break
                }
            }

            result.push({
                x,
                width: w,
                block,
                path,
                fill: zoneColors[powerToZone(pctForZone)],
                selected,
            })

            x += w
        }

        return result
    })

    let totalDurLabel = $derived(formatDuration(editor.totalDuration))
</script>

<div class="w-full bg-card rounded-xl border border-border p-4">
    <div class="flex items-center justify-between mb-2">
        <span class="text-xs text-muted-foreground font-medium"
            >Workout Profile</span
        >
        <div class="flex gap-3 text-xs text-muted-foreground">
            <span
                >Duration: <strong class="text-foreground"
                    >{totalDurLabel}</strong
                ></span
            >
            <span
                >IF: <strong class="text-foreground"
                    >{(editor.intensityFactor * 100).toFixed(0)}%</strong
                ></span
            >
            <span
                >TSS: <strong class="text-foreground">{editor.tss}</strong
                ></span
            >
            {#if athlete.profile.ftpWatts}
                <span
                    >FTP: <strong class="text-foreground"
                        >{athlete.profile.ftpWatts}W</strong
                    ></span
                >
            {/if}
        </div>
    </div>

    <!-- Chart: wrapper is relative so HTML labels can overlay -->
    <div class="relative">
        <!-- Grid percent labels (HTML, no stretching) -->
        {#each [0.5, 0.75, 1.0, 1.2] as pct}
            {@const topPx = pctToY(pct) - 3}
            <span
                class="absolute left-1 text-[10px] text-foreground/40 leading-none pointer-events-none select-none"
                style="top: {topPx}px">{Math.round(pct * 100)}%</span
            >
        {/each}

        <svg
            viewBox="0 0 {WIDTH} {HEIGHT}"
            preserveAspectRatio="none"
            class="w-full h-[200px]"
            role="img"
            aria-label="Workout power profile chart showing {editor.workout
                .blocks.length} blocks over {totalDurLabel}"
        >
            <!-- Grid lines -->
            {#each [0.5, 0.75, 1.0, 1.2] as pct}
                <line
                    x1="0"
                    y1={pctToY(pct)}
                    x2={WIDTH}
                    y2={pctToY(pct)}
                    stroke="currentColor"
                    stroke-opacity="0.1"
                    stroke-dasharray="4,4"
                    vector-effect="non-scaling-stroke"
                />
            {/each}

            <!-- Baseline -->
            <line
                x1="0"
                y1={HEIGHT - PADDING_BOTTOM}
                x2={WIDTH}
                y2={HEIGHT - PADDING_BOTTOM}
                stroke="currentColor"
                stroke-opacity="0.2"
                vector-effect="non-scaling-stroke"
            />

            <!-- Blocks -->
            {#each segments as seg}
                <path
                    d={seg.path}
                    fill={seg.fill}
                    opacity={seg.selected ? 1 : 0.75}
                    stroke={seg.selected ? 'var(--color-primary)' : 'none'}
                    stroke-width={seg.selected ? '0.3' : '0'}
                    class="cursor-pointer transition-opacity"
                    role="button"
                    tabindex="0"
                    onclick={() => {
                        editor.selectedId = seg.block.id
                    }}
                    onkeydown={e => {
                        if (e.key === 'Enter' || e.key === ' ')
                            editor.selectedId = seg.block.id
                    }}
                />
            {/each}

            <!-- FTP line -->
            <line
                x1="0"
                y1={pctToY(1.0)}
                x2={WIDTH}
                y2={pctToY(1.0)}
                stroke="var(--color-primary)"
                stroke-opacity="0.5"
                stroke-width="1"
                stroke-dasharray="4,4"
                vector-effect="non-scaling-stroke"
            />
        </svg>
    </div>
</div>
