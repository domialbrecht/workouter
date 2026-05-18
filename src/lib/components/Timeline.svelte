<script lang="ts">
    import {editor} from '$lib/state/editor.svelte'
    import {createBlock} from '$lib/blocks'
    import BlockChip from './BlockChip.svelte'
    import {dndzone} from 'svelte-dnd-action'
    import type {Block} from '$lib/types/workout'
    import {flip} from 'svelte/animate'

    const flipDurationMs = 200

    let items = $derived(editor.workout.blocks.map(b => ({...b, id: b.id})))

    function handleDndConsider(e: CustomEvent<{items: Block[]}>) {
        editor.setBlocks(e.detail.items)
    }

    function handleDndFinalize(e: CustomEvent<{items: Block[]}>) {
        editor.setBlocks(e.detail.items)
    }

    function handleDrop(e: DragEvent) {
        e.preventDefault()
        const kind = e.dataTransfer?.getData('application/x-block-kind') as
            | Block['kind']
            | undefined
        if (kind) {
            editor.addBlock(createBlock(kind))
        }
    }

    function handleDragOver(e: DragEvent) {
        e.preventDefault()
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy'
    }
</script>

<div
    class="flex-1 flex flex-col min-h-0"
    role="region"
    aria-label="Workout timeline"
    ondrop={handleDrop}
    ondragover={handleDragOver}
>
    {#if editor.workout.blocks.length === 0}
        <div
            class="flex-1 flex items-center justify-center text-muted-foreground text-sm"
        >
            <div class="text-center space-y-2">
                <p class="text-lg font-medium">No blocks yet</p>
                <p>
                    Click a block type on the left, use keyboard shortcuts, or
                    drag blocks here
                </p>
                <p class="text-xs">
                    Press <kbd class="px-1.5 py-0.5 bg-muted rounded font-mono"
                        >?</kbd
                    > for all shortcuts
                </p>
            </div>
        </div>
    {:else}
        <div
            class="flex gap-2 p-4 overflow-x-auto items-end min-h-[100px]"
            use:dndzone={{items, flipDurationMs, type: 'blocks'}}
            onconsider={handleDndConsider}
            onfinalize={handleDndFinalize}
        >
            {#each items as block, i (block.id)}
                <div animate:flip={{duration: flipDurationMs}}>
                    <BlockChip
                        {block}
                        index={i}
                        selected={block.id === editor.selectedId}
                        onclick={() => {
                            editor.selectedId = block.id
                        }}
                    />
                </div>
            {/each}
        </div>
    {/if}
</div>
