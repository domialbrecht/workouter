<script lang="ts">
    import {editor} from '$lib/state/editor.svelte'
    import {createBlock, blockLabel} from '$lib/blocks'
    import {presets} from '$lib/presets'
    import type {Block} from '$lib/types/workout'

    interface Props {
        open: boolean
        onclose: () => void
        onsettings?: () => void
        onexport?: () => void
        onlibrary?: () => void
    }

    let {open, onclose, onsettings, onexport, onlibrary}: Props = $props()
    let query = $state('')
    let inputEl: HTMLInputElement | undefined = $state()
    let selectedIndex = $state(0)

    interface CommandItem {
        id: string
        label: string
        category: string
        action: () => void
    }

    const allCommands: CommandItem[] = $derived.by(() => {
        const cmds: CommandItem[] = [
            // Block insertion
            {
                id: 'add-steady',
                label: 'Add Steady Block',
                category: 'Insert',
                action: () => editor.addBlock(createBlock('steady')),
            },
            {
                id: 'add-ramp',
                label: 'Add Ramp Block',
                category: 'Insert',
                action: () => editor.addBlock(createBlock('ramp')),
            },
            {
                id: 'add-intervals',
                label: 'Add Intervals Block',
                category: 'Insert',
                action: () => editor.addBlock(createBlock('intervals')),
            },
            {
                id: 'add-free',
                label: 'Add Free Ride Block',
                category: 'Insert',
                action: () => editor.addBlock(createBlock('free')),
            },
            {
                id: 'add-hr',
                label: 'Add HR Block',
                category: 'Insert',
                action: () => editor.addBlock(createBlock('hr')),
            },
            // Actions
            {
                id: 'new',
                label: 'New Workout',
                category: 'File',
                action: () => editor.newWorkout(),
            },
            {
                id: 'export',
                label: 'Export Workout',
                category: 'File',
                action: () => onexport?.(),
            },
            {
                id: 'library',
                label: 'Open Library',
                category: 'File',
                action: () => onlibrary?.(),
            },
            {
                id: 'settings',
                label: 'Open Settings',
                category: 'File',
                action: () => onsettings?.(),
            },
            {
                id: 'undo',
                label: 'Undo',
                category: 'Edit',
                action: () => editor.undo(),
            },
            {
                id: 'redo',
                label: 'Redo',
                category: 'Edit',
                action: () => editor.redo(),
            },
            {
                id: 'delete',
                label: 'Delete Selected Block',
                category: 'Edit',
                action: () => editor.deleteSelected(),
            },
            {
                id: 'duplicate',
                label: 'Duplicate Selected Block',
                category: 'Edit',
                action: () => editor.duplicateSelected(),
            },
        ]

        // Presets
        for (const preset of presets) {
            cmds.push({
                id: `preset-${preset.name}`,
                label: `Load Preset: ${preset.name}`,
                category: 'Presets',
                action: () => {
                    editor.setBlocks(preset.blocks())
                    editor.workout.name = preset.name
                    editor.workout.description = preset.description
                },
            })
        }

        return cmds
    })

    let filtered = $derived(
        query.trim()
            ? allCommands.filter(c =>
                  c.label.toLowerCase().includes(query.toLowerCase()),
              )
            : allCommands,
    )

    $effect(() => {
        if (open) {
            query = ''
            selectedIndex = 0
            // Focus input after DOM update
            setTimeout(() => inputEl?.focus(), 10)
        }
    })

    function execute(cmd: CommandItem) {
        cmd.action()
        onclose()
    }

    function handleKeydown(e: KeyboardEvent) {
        if (e.key === 'Escape') {
            onclose()
        } else if (e.key === 'ArrowDown') {
            e.preventDefault()
            selectedIndex = Math.min(selectedIndex + 1, filtered.length - 1)
        } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            selectedIndex = Math.max(selectedIndex - 1, 0)
        } else if (e.key === 'Enter') {
            e.preventDefault()
            if (filtered[selectedIndex]) execute(filtered[selectedIndex])
        }
    }
</script>

{#if open}
    <div
        class="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-[20vh]"
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        tabindex="-1"
        onclick={onclose}
        onkeydown={handleKeydown}
    >
        <div
            class="bg-popover text-popover-foreground border border-border rounded-xl shadow-xl w-full max-w-md overflow-hidden"
            role="presentation"
            onclick={e => e.stopPropagation()}
        >
            <div class="p-3 border-b border-border">
                <input
                    bind:this={inputEl}
                    bind:value={query}
                    type="text"
                    placeholder="Type a command..."
                    class="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                    onkeydown={handleKeydown}
                />
            </div>
            <div class="max-h-[300px] overflow-y-auto p-1">
                {#each filtered as cmd, i (cmd.id)}
                    <button
                        type="button"
                        class="w-full flex items-center justify-between px-3 py-2 text-sm rounded-md transition-colors
							{i === selectedIndex
                            ? 'bg-accent text-accent-foreground'
                            : 'hover:bg-accent/50'}"
                        onclick={() => execute(cmd)}
                        onmouseenter={() => {
                            selectedIndex = i
                        }}
                    >
                        <span>{cmd.label}</span>
                        <span class="text-[10px] text-muted-foreground"
                            >{cmd.category}</span
                        >
                    </button>
                {/each}
                {#if filtered.length === 0}
                    <p class="text-sm text-muted-foreground p-3 text-center">
                        No commands found
                    </p>
                {/if}
            </div>
        </div>
    </div>
{/if}
