<script lang="ts">
    import {editor} from '$lib/state/editor.svelte'
    import {athlete} from '$lib/state/athlete.svelte'
    import type {Block} from '$lib/types/workout'
    import {formatDuration, parseDuration, pctDisplay} from '$lib/utils'
    import {getBlockDuration} from '$lib/types/workout'
    import ZonePowerInput from './ZonePowerInput.svelte'
    import HrPicker from './HrPicker.svelte'

    let block = $derived(editor.selectedBlock)

    function updateField(field: string, value: any) {
        if (!block) return
        editor.updateBlock(block.id, {[field]: value} as any)
    }

    function handleDurationInput(e: Event) {
        const input = e.target as HTMLInputElement
        const sec = parseDuration(input.value)
        if (sec !== null && sec >= 5) {
            updateField('durationSec', sec)
        }
    }

    function handleNumberInput(field: string, e: Event, min = 0, max = 2) {
        const input = e.target as HTMLInputElement
        const val = parseFloat(input.value) / 100
        if (!isNaN(val) && val >= min && val <= max) {
            updateField(field, val)
        }
    }

    function handleIntInput(field: string, e: Event, min = 1, max = 100) {
        const input = e.target as HTMLInputElement
        const val = parseInt(input.value)
        if (!isNaN(val) && val >= min && val <= max) {
            updateField(field, val)
        }
    }

    function handleIntervalDurationInput(field: string, e: Event) {
        const input = e.target as HTMLInputElement
        const sec = parseDuration(input.value)
        if (sec !== null && sec >= 5) {
            updateField(field, sec)
        }
    }
</script>

<aside
    class="w-64 shrink-0 border-l border-border bg-sidebar p-4 overflow-y-auto"
>
    {#if !block}
        <div class="text-muted-foreground text-sm text-center mt-8">
            <p class="font-medium">No block selected</p>
            <p class="text-xs mt-1">
                Click a block or press <kbd
                    class="px-1 py-0.5 bg-muted rounded font-mono">j</kbd
                >/<kbd class="px-1 py-0.5 bg-muted rounded font-mono">k</kbd> to navigate
            </p>
        </div>
    {:else}
        <h3 class="text-sm font-semibold mb-4 text-foreground">
            Block Properties
        </h3>

        <!-- Duration -->
        <label class="block mb-3">
            <span class="text-xs font-medium text-muted-foreground"
                >Duration</span
            >
            <input
                type="text"
                class="mt-1 w-full px-3 py-1.5 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                value={formatDuration(getBlockDuration(block))}
                onchange={handleDurationInput}
            />
            <span class="text-[10px] text-muted-foreground mt-0.5 block"
                >Format: mm:ss or h:mm:ss • <kbd>[</kbd>/<kbd>]</kbd> to nudge</span
            >
        </label>

        <!-- Cadence (all block types) -->
        <label class="block mb-3">
            <span class="text-xs font-medium text-muted-foreground"
                >Cadence (optional)</span
            >
            <input
                type="number"
                class="mt-1 w-full px-3 py-1.5 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                value={block.cadence ?? ''}
                placeholder="rpm"
                min="40"
                max="200"
                onchange={e => {
                    const val = parseInt((e.target as HTMLInputElement).value)
                    updateField('cadence', isNaN(val) ? undefined : val)
                }}
            />
        </label>

        {#if block.kind === 'steady'}
            <div class="mb-3">
                <span class="text-xs font-medium text-muted-foreground"
                    >Power</span
                >
                <div class="mt-1">
                    <ZonePowerInput
                        label="Power"
                        pct={block.powerPct}
                        ftpWatts={athlete.profile.ftpWatts || undefined}
                        onchange={v => updateField('powerPct', v)}
                    />
                </div>
            </div>
        {:else if block.kind === 'ramp'}
            <div class="mb-3">
                <span class="text-xs font-medium text-muted-foreground"
                    >From Power</span
                >
                <div class="mt-1">
                    <ZonePowerInput
                        label="From Power"
                        pct={block.fromPct}
                        ftpWatts={athlete.profile.ftpWatts || undefined}
                        onchange={v => updateField('fromPct', v)}
                    />
                </div>
            </div>
            <div class="mb-3">
                <span class="text-xs font-medium text-muted-foreground"
                    >To Power</span
                >
                <div class="mt-1">
                    <ZonePowerInput
                        label="To Power"
                        pct={block.toPct}
                        ftpWatts={athlete.profile.ftpWatts || undefined}
                        onchange={v => updateField('toPct', v)}
                    />
                </div>
            </div>
        {:else if block.kind === 'intervals'}
            <label class="block mb-3">
                <span class="text-xs font-medium text-muted-foreground"
                    >Repeats</span
                >
                <input
                    type="number"
                    class="mt-1 w-full px-3 py-1.5 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                    value={block.repeats}
                    min="1"
                    max="100"
                    onchange={e => handleIntInput('repeats', e, 1, 100)}
                />
            </label>
            <label class="block mb-3">
                <span class="text-xs font-medium text-muted-foreground"
                    >On Duration</span
                >
                <input
                    type="text"
                    class="mt-1 w-full px-3 py-1.5 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                    value={formatDuration(block.onSec)}
                    onchange={e => handleIntervalDurationInput('onSec', e)}
                />
                <span class="text-[10px] text-muted-foreground mt-0.5 block"
                    >Format: mm:ss</span
                >
            </label>
            <label class="block mb-3">
                <span class="text-xs font-medium text-muted-foreground"
                    >Off Duration</span
                >
                <input
                    type="text"
                    class="mt-1 w-full px-3 py-1.5 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                    value={formatDuration(block.offSec)}
                    onchange={e => handleIntervalDurationInput('offSec', e)}
                />
                <span class="text-[10px] text-muted-foreground mt-0.5 block"
                    >Format: mm:ss</span
                >
            </label>
            <div class="mb-3">
                <span class="text-xs font-medium text-muted-foreground"
                    >On Power</span
                >
                <div class="mt-1">
                    <ZonePowerInput
                        label="On Power"
                        pct={block.onPct}
                        ftpWatts={athlete.profile.ftpWatts || undefined}
                        onchange={v => updateField('onPct', v)}
                    />
                </div>
            </div>
            <div class="mb-3">
                <span class="text-xs font-medium text-muted-foreground"
                    >Off Power</span
                >
                <div class="mt-1">
                    <ZonePowerInput
                        label="Off Power"
                        pct={block.offPct}
                        ftpWatts={athlete.profile.ftpWatts || undefined}
                        onchange={v => updateField('offPct', v)}
                    />
                </div>
            </div>
        {:else if block.kind === 'hr'}
            <div class="mb-3">
                <span class="text-xs font-medium text-muted-foreground"
                    >HR Target</span
                >
                <div class="mt-1">
                    <HrPicker
                        hrPct={block.hrPct}
                        targetType={block.targetType}
                        hrMax={athlete.profile.hrMax || undefined}
                        lthr={athlete.profile.lthr || undefined}
                        onchange={(pct, type) => {
                            editor.updateBlock(block.id, {
                                hrPct: pct,
                                targetType: type,
                            } as any)
                        }}
                    />
                </div>
            </div>
        {/if}

        <!-- Action buttons -->
        <div class="mt-4 pt-4 border-t border-border space-y-2">
            <button
                type="button"
                class="w-full px-3 py-1.5 text-xs font-medium bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors"
                onclick={() => editor.duplicateSelected()}
            >
                Duplicate <kbd class="ml-1 font-mono opacity-60">D</kbd>
            </button>
            <button
                type="button"
                class="w-full px-3 py-1.5 text-xs font-medium bg-destructive text-destructive-foreground rounded-md hover:bg-destructive/80 transition-colors"
                onclick={() => editor.deleteSelected()}
            >
                Delete <kbd class="ml-1 font-mono opacity-60">X</kbd>
            </button>
        </div>
    {/if}
</aside>
