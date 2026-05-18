<script lang="ts">
    import {editor} from '$lib/state/editor.svelte'
    import {downloadZwo} from '$lib/export/zwo'

    interface Props {
        open: boolean
        onclose: () => void
    }

    let {open, onclose}: Props = $props()
    let filename = $state('')

    $effect(() => {
        if (open) {
            filename = editor.workout.name.replace(/[^a-zA-Z0-9_\- ]/g, '')
        }
    })

    function doExport() {
        if (filename.trim()) {
            editor.workout.name = filename.trim()
        }
        downloadZwo(editor.workout)
        onclose()
    }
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
        aria-label="Export workout"
        tabindex="-1"
        onclick={onclose}
        onkeydown={e => {
            if (e.key === 'Escape') onclose()
        }}
    >
        <div
            class="bg-popover text-popover-foreground border border-border rounded-xl shadow-xl max-w-sm w-full p-6"
            role="presentation"
            onclick={e => e.stopPropagation()}
            onkeydown={e => {
                if (e.key === 'Enter') doExport()
            }}
        >
            <h2 class="text-lg font-semibold mb-4">Export Workout</h2>

            <label class="block mb-4">
                <span class="text-sm font-medium text-muted-foreground"
                    >Filename</span
                >
                <input
                    type="text"
                    bind:value={filename}
                    class="mt-1 w-full px-3 py-2 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder="My Workout"
                />
            </label>

            <label class="block mb-4">
                <span class="text-sm font-medium text-muted-foreground"
                    >Format</span
                >
                <select
                    class="mt-1 w-full px-3 py-2 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                    disabled
                >
                    <option value="zwo">.zwo (Zwift)</option>
                    <option value="fit" disabled
                        >.fit (Garmin) — coming soon</option
                    >
                </select>
            </label>

            <div class="flex gap-2 justify-end mt-6">
                <button
                    type="button"
                    class="px-4 py-2 text-sm font-medium bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors"
                    onclick={onclose}
                >
                    Cancel
                </button>
                <button
                    type="button"
                    class="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                    onclick={doExport}
                    disabled={editor.workout.blocks.length === 0}
                >
                    Download .zwo
                </button>
            </div>
        </div>
    </div>
{/if}
