<script lang="ts">
    import {editor} from '$lib/state/editor.svelte'
</script>

{#if editor.selectedId}
    <div
        class="shrink-0 flex items-center gap-4 px-4 py-1.5 border-t border-border bg-card/80 backdrop-blur text-xs text-muted-foreground overflow-x-auto"
    >
        <span class="flex items-center gap-1"
            ><kbd class="px-1 py-0.5 rounded bg-muted font-mono text-[10px]"
                >←</kbd
            ><kbd class="px-1 py-0.5 rounded bg-muted font-mono text-[10px]"
                >→</kbd
            > navigate</span
        >
        <span class="flex items-center gap-1"
            ><kbd class="px-1 py-0.5 rounded bg-muted font-mono text-[10px]"
                >⇧←</kbd
            ><kbd class="px-1 py-0.5 rounded bg-muted font-mono text-[10px]"
                >⇧→</kbd
            > reorder</span
        >
        <span class="flex items-center gap-1"
            ><kbd class="px-1 py-0.5 rounded bg-muted font-mono text-[10px]"
                >[</kbd
            ><kbd class="px-1 py-0.5 rounded bg-muted font-mono text-[10px]"
                >]</kbd
            > ±15s</span
        >
        <span class="flex items-center gap-1"
            ><kbd class="px-1 py-0.5 rounded bg-muted font-mono text-[10px]"
                >⇧[</kbd
            ><kbd class="px-1 py-0.5 rounded bg-muted font-mono text-[10px]"
                >⇧]</kbd
            > ±1min</span
        >
        <span class="flex items-center gap-1"
            ><kbd class="px-1 py-0.5 rounded bg-muted font-mono text-[10px]"
                >-</kbd
            ><kbd class="px-1 py-0.5 rounded bg-muted font-mono text-[10px]"
                >=</kbd
            > ±5% power</span
        >
        <span class="flex items-center gap-1"
            ><kbd class="px-1 py-0.5 rounded bg-muted font-mono text-[10px]"
                >d</kbd
            > duplicate</span
        >
        <span class="flex items-center gap-1"
            ><kbd class="px-1 py-0.5 rounded bg-muted font-mono text-[10px]"
                >x</kbd
            > delete</span
        >
        <span class="flex items-center gap-1"
            ><kbd class="px-1 py-0.5 rounded bg-muted font-mono text-[10px]"
                >y</kbd
            > copy</span
        >
        <span class="flex items-center gap-1"
            ><kbd class="px-1 py-0.5 rounded bg-muted font-mono text-[10px]"
                >p</kbd
            > paste</span
        >
    </div>
{/if}
