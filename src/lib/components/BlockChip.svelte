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

    const zoneColors: Record<number, string> = {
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
        return zoneColors[powerToZone(pct)] || zoneColors[2]
    }

    function getBlockInfo(block: Block): string {
        switch (block.kind) {
            case 'steady':
                return pctDisplay(block.powerPct)
            case 'ramp':
                return `${pctDisplay(block.fromPct)} → ${pctDisplay(block.toPct)}`
            case 'intervals':
                return `${block.repeats}× ${pctDisplay(block.onPct)} / ${pctDisplay(block.offPct)}`
            case 'free':
                return 'Free ride'
            case 'hr':
                return `HR ${pctDisplay(block.hrPct)}`
        }
    }

    function getSubInfo(block: Block): string | null {
        if (block.kind === 'intervals') {
            return `${formatDuration(block.onSec)} on · ${formatDuration(block.offSec)} off`
        }
        return null
    }
</script>

<button
    type="button"
    class="group relative flex flex-col min-w-24 max-w-35 rounded-xl border-2 transition-all duration-150 overflow-hidden text-left
        {selected
        ? 'border-white shadow-xl scale-[1.06] ring-4 ring-black/25'
        : 'border-transparent hover:border-white/30 hover:scale-[1.02]'}"
    style="background: linear-gradient(160deg, color-mix(in oklch, {getZoneColor(
        block,
    )} 90%, white 10%) 0%, {getZoneColor(block)} 100%)"
    {onclick}
>
    <!-- Index badge -->
    <span
        class="absolute top-1.5 left-2 text-[9px] font-mono text-white/50 leading-none"
        >{index + 1}</span
    >

    <!-- Cadence badge (top-right) -->
    {#if block.cadence}
        <span
            class="absolute top-1.5 right-2 text-[9px] font-medium text-white/70 leading-none"
            >{block.cadence} rpm</span
        >
    {/if}

    <div class="px-3 pt-5 pb-3 space-y-0.5">
        <!-- Block type label -->
        <p
            class="text-[11px] font-semibold text-white/70 uppercase tracking-wide leading-none"
        >
            {blockLabel(block.kind)}
        </p>

        <!-- Main power / hr info -->
        <p class="text-sm font-bold text-white leading-snug">
            {getBlockInfo(block)}
        </p>

        <!-- Sub info (interval on/off) -->
        {#if getSubInfo(block)}
            <p class="text-[10px] text-white/65 leading-none">
                {getSubInfo(block)}
            </p>
        {/if}

        <!-- Duration -->
        <p class="text-[11px] text-white/60 pt-1 leading-none">
            {formatDuration(getBlockDuration(block))}
        </p>
    </div>
</button>
