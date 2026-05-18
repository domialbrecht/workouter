<script lang="ts">
    import {editor} from '$lib/state/editor.svelte'
    import {
        listWorkouts,
        deleteWorkout,
        saveWorkout,
        duplicateWorkout,
    } from '$lib/db/db'
    import type {Workout} from '$lib/types/workout'
    import {downloadZwo} from '$lib/export/zwo'
    import {Trash2, Copy, Download, FolderOpen} from 'lucide-svelte'

    interface Props {
        open: boolean
        onclose: () => void
    }

    let {open, onclose}: Props = $props()
    let workouts = $state<Workout[]>([])
    let loading = $state(false)

    $effect(() => {
        if (open) {
            refresh()
        }
    })

    async function refresh() {
        loading = true
        workouts = await listWorkouts()
        loading = false
    }

    async function handleOpen(w: Workout) {
        editor.loadWorkout(w)
        onclose()
    }

    async function handleDelete(id: string) {
        await deleteWorkout(id)
        await refresh()
    }

    async function handleDuplicate(id: string) {
        await duplicateWorkout(id)
        await refresh()
    }

    function handleExport(w: Workout) {
        downloadZwo(w)
    }

    function formatDate(ts: number): string {
        return new Date(ts).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        })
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
        aria-label="Workout library"
        tabindex="-1"
        onclick={onclose}
        onkeydown={e => {
            if (e.key === 'Escape') onclose()
        }}
    >
        <div
            class="bg-popover text-popover-foreground border border-border rounded-xl shadow-xl max-w-lg w-full max-h-[70vh] overflow-hidden flex flex-col"
            role="presentation"
            onclick={e => e.stopPropagation()}
        >
            <div
                class="p-4 border-b border-border flex items-center justify-between"
            >
                <h2 class="text-lg font-semibold">Workout Library</h2>
                <button
                    type="button"
                    class="text-muted-foreground hover:text-foreground text-xl"
                    onclick={onclose}>&times;</button
                >
            </div>
            <div class="flex-1 overflow-y-auto p-4">
                {#if loading}
                    <p class="text-sm text-muted-foreground text-center py-8">
                        Loading...
                    </p>
                {:else if workouts.length === 0}
                    <p class="text-sm text-muted-foreground text-center py-8">
                        No saved workouts yet. Press ⌘S to save the current
                        workout.
                    </p>
                {:else}
                    <div class="space-y-2">
                        {#each workouts as w (w.id)}
                            <div
                                class="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                            >
                                <div class="flex-1 min-w-0">
                                    <p class="text-sm font-medium truncate">
                                        {w.name}
                                    </p>
                                    <p class="text-xs text-muted-foreground">
                                        {w.blocks.length} blocks • {formatDate(
                                            w.updatedAt,
                                        )}
                                    </p>
                                </div>
                                <div class="flex items-center gap-1">
                                    <button
                                        type="button"
                                        class="p-1.5 rounded hover:bg-accent"
                                        title="Open"
                                        onclick={() => handleOpen(w)}
                                    >
                                        <FolderOpen class="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                        type="button"
                                        class="p-1.5 rounded hover:bg-accent"
                                        title="Export"
                                        onclick={() => handleExport(w)}
                                    >
                                        <Download class="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                        type="button"
                                        class="p-1.5 rounded hover:bg-accent"
                                        title="Duplicate"
                                        onclick={() => handleDuplicate(w.id)}
                                    >
                                        <Copy class="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                        type="button"
                                        class="p-1.5 rounded hover:bg-destructive/20 text-destructive"
                                        title="Delete"
                                        onclick={() => handleDelete(w.id)}
                                    >
                                        <Trash2 class="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        {/each}
                    </div>
                {/if}
            </div>
        </div>
    </div>
{/if}
