<script lang="ts">
    import {powerToZone} from '$lib/types/workout'

    interface Props {
        label: string
        pct: number
        ftpWatts?: number
        onchange: (newPct: number) => void
    }

    const ZONES = [
        {
            num: 1,
            name: 'Active Recovery',
            lower: 0,
            upper: 55,
            range: '< 56%',
            color: 'var(--color-zone-1)',
        },
        {
            num: 2,
            name: 'Endurance',
            lower: 56,
            upper: 75,
            range: '56–75%',
            color: 'var(--color-zone-2)',
        },
        {
            num: 3,
            name: 'Tempo',
            lower: 76,
            upper: 90,
            range: '76–90%',
            color: 'var(--color-zone-3)',
        },
        {
            num: 4,
            name: 'Threshold',
            lower: 91,
            upper: 105,
            range: '91–105%',
            color: 'var(--color-zone-4)',
        },
        {
            num: 5,
            name: 'VO₂ Max',
            lower: 106,
            upper: 120,
            range: '106–120%',
            color: 'var(--color-zone-5)',
        },
        {
            num: 6,
            name: 'Anaerobic',
            lower: 121,
            upper: 150,
            range: '121–150%',
            color: 'var(--color-zone-6)',
        },
        {
            num: 7,
            name: 'Neuromuscular',
            lower: 151,
            upper: 200,
            range: '> 150%',
            color: 'var(--color-zone-7)',
        },
    ]

    let {label, pct, ftpWatts, onchange}: Props = $props()

    let open = $state(false)
    let draft = $state(0)

    // Keep draft in sync when the prop changes externally (e.g. block switch)
    $effect(() => {
        draft = Math.round(pct * 100)
    })

    let activeZone = $derived(powerToZone(draft / 100))
    let activeZoneMeta = $derived(ZONES[activeZone - 1])
    let draftWatts = $derived(
        ftpWatts ? Math.round((draft / 100) * ftpWatts) : null,
    )

    function openPicker() {
        draft = Math.round(pct * 100)
        open = true
    }

    function selectZone(zoneNum: number) {
        draft = ZONES[zoneNum - 1].lower === 0 ? 40 : ZONES[zoneNum - 1].lower
    }

    function handleDraftInput(e: Event) {
        const val = parseInt((e.target as HTMLInputElement).value)
        if (!isNaN(val)) draft = val
    }

    function confirm() {
        const clamped = Math.max(0.2, Math.min(2.0, draft / 100))
        onchange(clamped)
        open = false
    }

    function cancel() {
        open = false
    }
</script>

<div class="space-y-1">
    <!-- Trigger / summary row -->
    <button
        type="button"
        class="w-full flex items-center justify-between px-3 py-1.5 text-sm bg-background border border-input rounded-md hover:border-ring focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
        onclick={openPicker}
    >
        <span class="font-medium">{Math.round(pct * 100)}% FTP</span>
        <span class="flex items-center gap-2 text-muted-foreground text-xs">
            {#if ftpWatts}
                <span>{Math.round(pct * ftpWatts)}W</span>
            {/if}
            <!-- Zone badge -->
            <span
                class="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                style="background: {ZONES[powerToZone(pct) - 1].color}"
                >Z{powerToZone(pct)}</span
            >
            <svg
                class="w-3 h-3 opacity-40 {open
                    ? 'rotate-180'
                    : ''} transition-transform"
                viewBox="0 0 12 12"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
            >
                <path d="M2 4l4 4 4-4" />
            </svg>
        </span>
    </button>

    <!-- Picker panel -->
    {#if open}
        <div
            class="rounded-lg border border-border bg-card p-3 space-y-3 shadow-sm"
        >
            <!-- Zone buttons -->
            <div class="flex gap-1.5 justify-between">
                {#each ZONES as z}
                    <button
                        type="button"
                        title="Z{z.num} {z.name} ({z.range})"
                        class="flex-1 h-8 rounded-full text-xs font-bold text-white transition-all focus:outline-none focus:ring-2 focus:ring-ring"
                        style="background: {z.color}; opacity: {activeZone ===
                        z.num
                            ? 1
                            : 0.35}; transform: {activeZone === z.num
                            ? 'scale(1.15)'
                            : 'scale(1)'}"
                        onclick={() => selectZone(z.num)}>Z{z.num}</button
                    >
                {/each}
            </div>

            <!-- Active zone hint -->
            <p class="text-[11px] text-muted-foreground text-center">
                <strong class="text-foreground">{activeZoneMeta.name}</strong> — {activeZoneMeta.range}
            </p>

            <!-- Input row -->
            <div class="flex items-center gap-2">
                <input
                    type="number"
                    class="flex-1 min-w-0 px-3 py-1.5 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring text-center font-medium"
                    value={draft}
                    min="20"
                    max="200"
                    oninput={handleDraftInput}
                    onchange={handleDraftInput}
                />
                <span class="text-xs text-muted-foreground shrink-0">% FTP</span
                >
                {#if draftWatts !== null}
                    <span class="text-xs text-muted-foreground shrink-0"
                        >= {draftWatts}W</span
                    >
                {/if}
            </div>

            <!-- Actions -->
            <div class="flex gap-2">
                <button
                    type="button"
                    class="flex-1 px-3 py-1.5 text-xs font-medium bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors"
                    onclick={cancel}>Cancel</button
                >
                <button
                    type="button"
                    class="flex-1 px-3 py-1.5 text-xs font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                    onclick={confirm}>Set Power</button
                >
            </div>
        </div>
    {/if}
</div>
