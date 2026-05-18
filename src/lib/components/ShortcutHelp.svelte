<script lang="ts">
    import {shortcutDefs} from '$lib/keyboard/shortcuts'

    interface Props {
        open: boolean
        onclose: () => void
    }

    let {open, onclose}: Props = $props()

    const categories = $derived.by(() => {
        const map = new Map<string, typeof shortcutDefs>()
        const seen = new Set<string>()
        for (const def of shortcutDefs) {
            // Deduplicate by label (some keys share the same action)
            const key = `${def.category}:${def.label}`
            if (seen.has(key)) continue
            seen.add(key)
            if (!map.has(def.category)) map.set(def.category, [])
            map.get(def.category)!.push(def)
        }
        return map
    })

    const metaShortcuts = [
        {key: '⌘S', label: 'Save workout'},
        {key: '⌘E', label: 'Export workout'},
        {key: '⌘K', label: 'Command palette'},
        {key: '⌘,', label: 'Settings'},
        {key: '⌘Z', label: 'Undo'},
        {key: '⇧⌘Z', label: 'Redo'},
        {key: '?', label: 'This help'},
    ]
</script>

<svelte:window
    onkeydown={e => {
        if (open && e.key === 'Escape') onclose()
    }}
/>

{#if open}
    <div
        class="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Keyboard shortcuts"
        tabindex="-1"
        onclick={onclose}
        onkeydown={e => {
            if (e.key === 'Escape') onclose()
        }}
    >
        <div
            class="bg-popover text-popover-foreground border border-border rounded-xl shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6"
            role="presentation"
            onclick={e => e.stopPropagation()}
        >
            <div class="flex items-center justify-between mb-4">
                <h2 class="text-lg font-semibold">Keyboard Shortcuts</h2>
                <button
                    type="button"
                    class="text-muted-foreground hover:text-foreground text-xl leading-none"
                    onclick={onclose}>&times;</button
                >
            </div>

            <!-- Meta shortcuts -->
            <div class="mb-4">
                <h3
                    class="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2"
                >
                    Global
                </h3>
                <div class="grid grid-cols-2 gap-1">
                    {#each metaShortcuts as s}
                        <div
                            class="flex items-center justify-between py-1 px-2 rounded text-sm"
                        >
                            <span>{s.label}</span>
                            <kbd
                                class="text-[11px] font-mono bg-muted text-muted-foreground px-1.5 py-0.5 rounded"
                                >{s.key}</kbd
                            >
                        </div>
                    {/each}
                </div>
            </div>

            {#each [...categories.entries()] as [category, defs]}
                <div class="mb-4">
                    <h3
                        class="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2"
                    >
                        {category}
                    </h3>
                    <div class="grid grid-cols-2 gap-1">
                        {#each defs as def}
                            <div
                                class="flex items-center justify-between py-1 px-2 rounded text-sm"
                            >
                                <span>{def.label}</span>
                                <kbd
                                    class="text-[11px] font-mono bg-muted text-muted-foreground px-1.5 py-0.5 rounded"
                                    >{def.key}</kbd
                                >
                            </div>
                        {/each}
                    </div>
                </div>
            {/each}
        </div>
    </div>
{/if}
