<script lang="ts">
    import type {Block} from '$lib/types/workout'
    import {powerToZone, getBlockDuration} from '$lib/types/workout'
    import {formatDuration, pctDisplay} from '$lib/utils'
    import {blockLabel} from '$lib/blocks'

    interface Props {
        block: Block
        selected?: boolean
        index: number
        onclick?: () => void
    }

    let {block, selected = false, index, onclick}: Props = $props()

    const zoneHexColors: Record<number, string> = {
        1: 'var(--color-zone-1)',
        2: 'var(--color-zone-2)',
        3: 'var(--color-zone-3)',
        4: 'var(--color-zone-4)',
        5: 'var(--color-zone-5)',
        6: 'var(--color-zone-6)',
        7: 'var(--color-zone-7)',
    }

    function getZoneColor(block: Block): string {
        let pct = 0.5
        switch (block.kind) {
            case 'steady':
                pct = block.powerPct
                break
            case 'ramp':
                pct = (block.fromPct + block.toPct) / 2
                break
            case 'intervals':
                pct = block.onPct
                break
            case 'free':
                pct = 0.5
                break
            case 'hr':
                pct = 0.7
                break
        }
        return zoneHexColors[powerToZone(pct)] || zoneHexColors[2]
    }

    function getBlockInfo(block: Block): string {
        switch (block.kind) {
            case 'steady':
                return pctDisplay(block.powerPct)
            case 'ramp':
                return `${pctDisplay(block.fromPct)} → ${pctDisplay(block.toPct)}`
            case 'intervals':
                return `${block.repeats}× ${pctDisplay(block.onPct)}/${pctDisplay(block.offPct)}`
            case 'free':
                return 'Free'
            case 'hr':
                return `HR ${pctDisplay(block.hrPct)}`
        }
    }
</script>

<button
    type="button"
    class="relative flex flex-col items-center justify-center px-3 py-2 rounded-lg border-2 min-w-[80px] transition-all text-xs font-medium text-white
		{selected
        ? 'border-primary ring-2 ring-primary/30 shadow-md scale-105'
        : 'border-transparent hover:border-white/20'}"
    style="background-color: {getZoneColor(block)}"
    {onclick}
>
    <span class="absolute top-0.5 left-1.5 text-[9px] opacity-70 font-mono"
        >{index + 1}</span
    >
    <span class="font-semibold text-[11px] leading-tight"
        >{blockLabel(block.kind)}</span
    >
    <span class="text-[10px] opacity-90">{getBlockInfo(block)}</span>
    <span class="text-[10px] opacity-70 mt-0.5"
        >{formatDuration(getBlockDuration(block))}</span
    >
</button>
