<script lang="ts">
    import {athlete} from '$lib/state/athlete.svelte'

    interface Props {
        open: boolean
        onclose: () => void
    }

    let {open, onclose}: Props = $props()

    let ftp = $state(athlete.profile.ftpWatts)
    let hrMax = $state(athlete.profile.hrMax)
    let lthr = $state(athlete.profile.lthr)
    let weight = $state(athlete.profile.weightKg)

    $effect(() => {
        if (open) {
            ftp = athlete.profile.ftpWatts
            hrMax = athlete.profile.hrMax
            lthr = athlete.profile.lthr
            weight = athlete.profile.weightKg
        }
    })

    function save() {
        athlete.update({
            ftpWatts: ftp,
            hrMax,
            lthr,
            weightKg: weight,
        })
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
        aria-label="Settings"
        tabindex="-1"
        onmousedown={e => {
            if (e.target === e.currentTarget) onclose()
        }}
        onkeydown={e => {
            if (e.key === 'Escape') onclose()
        }}
    >
        <div
            class="bg-popover text-popover-foreground border border-border rounded-xl shadow-xl max-w-sm w-full p-6"
            role="presentation"
            onkeydown={e => {
                if (e.key === 'Enter') save()
            }}
        >
            <h2 class="text-lg font-semibold mb-4">Athlete Settings</h2>

            <label class="block mb-4">
                <span class="text-sm font-medium text-muted-foreground"
                    >FTP (watts)</span
                >
                <input
                    type="number"
                    bind:value={ftp}
                    min="50"
                    max="500"
                    class="mt-1 w-full px-3 py-2 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                />
            </label>

            <label class="block mb-4">
                <span class="text-sm font-medium text-muted-foreground"
                    >Max Heart Rate (bpm)</span
                >
                <input
                    type="number"
                    bind:value={hrMax}
                    min="100"
                    max="250"
                    class="mt-1 w-full px-3 py-2 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                />
            </label>

            <label class="block mb-4">
                <span class="text-sm font-medium text-muted-foreground"
                    >LTHR (bpm)</span
                >
                <input
                    type="number"
                    bind:value={lthr}
                    min="80"
                    max="220"
                    class="mt-1 w-full px-3 py-2 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                />
            </label>

            <label class="block mb-4">
                <span class="text-sm font-medium text-muted-foreground"
                    >Weight (kg)</span
                >
                <input
                    type="number"
                    bind:value={weight}
                    min="30"
                    max="200"
                    class="mt-1 w-full px-3 py-2 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                />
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
                    onclick={save}
                >
                    Save
                </button>
            </div>
        </div>
    </div>
{/if}
