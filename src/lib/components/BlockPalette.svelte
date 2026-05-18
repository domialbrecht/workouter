<script lang="ts">
    import {editor} from '$lib/state/editor.svelte'
    import {createBlock, blockLabel, blockShortcut} from '$lib/blocks'
    import type {Block} from '$lib/types/workout'
    import {
        Activity,
        TrendingUp,
        Repeat,
        Bike,
        Heart,
        ArrowUpRight,
        ArrowDownRight,
    } from 'lucide-svelte'

    const blockKinds: Block['kind'][] = [
        'steady',
        'ramp',
        'intervals',
        'free',
        'hr',
    ]

    function getIcon(kind: Block['kind']) {
        switch (kind) {
            case 'steady':
                return Activity
            case 'ramp':
                return TrendingUp
            case 'intervals':
                return Repeat
            case 'free':
                return Bike
            case 'hr':
                return Heart
        }
    }

    function handleAdd(kind: Block['kind']) {
        editor.addBlock(createBlock(kind))
    }

    function handleDragStart(e: DragEvent, kind: Block['kind']) {
        e.dataTransfer?.setData('application/x-block-kind', kind)
        e.dataTransfer!.effectAllowed = 'copy'
    }
</script>

<aside
    class="flex flex-col gap-1 p-3 border-r border-border bg-sidebar w-56 shrink-0"
>
    <h2
        class="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 px-2"
    >
        Blocks
    </h2>
    {#each blockKinds as kind}
        {@const Icon = getIcon(kind)}
        <button
            type="button"
            class="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-sidebar-foreground hover:bg-accent hover:text-accent-foreground transition-colors cursor-grab active:cursor-grabbing"
            onclick={() => handleAdd(kind)}
            draggable="true"
            ondragstart={e => handleDragStart(e, kind)}
        >
            <Icon class="w-4 h-4 shrink-0" />
            <span class="flex-1 text-left">{blockLabel(kind)}</span>
            <kbd
                class="text-[10px] font-mono bg-muted text-muted-foreground px-1.5 py-0.5 rounded"
            >
                {blockShortcut(kind)}
            </kbd>
        </button>
    {/each}

    <div class="mt-2 pt-2 border-t border-border">
        <button
            type="button"
            class="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-sidebar-foreground hover:bg-accent hover:text-accent-foreground transition-colors w-full"
            onclick={() => {
                const warmup = createBlock('ramp')
                ;(warmup as any).fromPct = 0.4
                ;(warmup as any).toPct = 0.75
                ;(warmup as any).durationSec = 600
                editor.addBlock(warmup)
            }}
        >
            <ArrowUpRight class="w-4 h-4 shrink-0" />
            <span class="flex-1 text-left">Warmup</span>
            <kbd
                class="text-[10px] font-mono bg-muted text-muted-foreground px-1.5 py-0.5 rounded"
                >W</kbd
            >
        </button>
        <button
            type="button"
            class="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-sidebar-foreground hover:bg-accent hover:text-accent-foreground transition-colors w-full"
            onclick={() => {
                const cooldown = createBlock('ramp')
                ;(cooldown as any).fromPct = 0.7
                ;(cooldown as any).toPct = 0.4
                ;(cooldown as any).durationSec = 300
                editor.addBlock(cooldown)
            }}
        >
            <ArrowDownRight class="w-4 h-4 shrink-0" />
            <span class="flex-1 text-left">Cooldown</span>
            <kbd
                class="text-[10px] font-mono bg-muted text-muted-foreground px-1.5 py-0.5 rounded"
                >C</kbd
            >
        </button>
    </div>
</aside>
