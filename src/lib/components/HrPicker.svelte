<script lang="ts">
    interface Props {
        hrPct: number
        targetType: 'pctMax' | 'pctLthr'
        hrMax?: number
        lthr?: number
        onchange: (hrPct: number, targetType: 'pctMax' | 'pctLthr') => void
    }

    // Standard 5-zone HR model (% of max HR)
    const HR_ZONES = [
        {
            num: 1,
            name: 'Recovery',
            lower: 50,
            upper: 59,
            range: '50–59%',
            color: 'var(--color-zone-1)',
        },
        {
            num: 2,
            name: 'Aerobic',
            lower: 60,
            upper: 69,
            range: '60–69%',
            color: 'var(--color-zone-2)',
        },
        {
            num: 3,
            name: 'Tempo',
            lower: 70,
            upper: 79,
            range: '70–79%',
            color: 'var(--color-zone-3)',
        },
        {
            num: 4,
            name: 'Threshold',
            lower: 80,
            upper: 89,
            range: '80–89%',
            color: 'var(--color-zone-4)',
        },
        {
            num: 5,
            name: 'Max Effort',
            lower: 90,
            upper: 100,
            range: '90–100%',
            color: 'var(--color-zone-5)',
        },
    ]

    let {hrPct, targetType, hrMax, lthr, onchange}: Props = $props()

    let open = $state(false)
    let draftPct = $state(0)
    let draftType = $state<'pctMax' | 'pctLthr'>('pctMax')

    $effect(() => {
        draftPct = Math.round(hrPct * 100)
        draftType = targetType
    })

    let baseHr = $derived(
        draftType === 'pctMax' ? (hrMax ?? null) : (lthr ?? null),
    )
    let draftBpm = $derived(
        baseHr ? Math.round((draftPct / 100) * baseHr) : null,
    )

    let displayBpm = $derived(
        (() => {
            const base =
                targetType === 'pctMax' ? (hrMax ?? null) : (lthr ?? null)
            return base ? Math.round(hrPct * base) : null
        })(),
    )

    function activeZone(pct: number): number {
        for (const z of HR_ZONES) {
            if (pct <= z.upper) return z.num
        }
        return 5
    }

    let activeZoneNum = $derived(activeZone(draftPct))
    let activeZoneMeta = $derived(HR_ZONES[activeZoneNum - 1])

    function selectZone(zoneNum: number) {
        draftPct = HR_ZONES[zoneNum - 1].lower
    }

    function handleDraftInput(e: Event) {
        const val = parseInt((e.target as HTMLInputElement).value)
        if (!isNaN(val)) draftPct = val
    }

    function confirm() {
        const clamped = Math.max(0.5, Math.min(1.0, draftPct / 100))
        onchange(clamped, draftType)
        open = false
    }
</script>

<div class="space-y-1">
    <!-- Trigger -->
    <button
        type="button"
        class="w-full flex items-center justify-between px-3 py-1.5 text-sm bg-background border border-input rounded-md hover:border-ring focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
        onclick={() => {
            draftPct = Math.round(hrPct * 100)
            draftType = targetType
            open = !open
        }}
    >
        <span class="font-medium"
            >{Math.round(hrPct * 100)}% {targetType === 'pctMax'
                ? 'Max HR'
                : 'LTHR'}</span
        >
        <span class="flex items-center gap-2 text-muted-foreground text-xs">
            {#if displayBpm !== null}
                <span>{displayBpm} bpm</span>
            {/if}
            <span
                class="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                style="background: {HR_ZONES[
                    activeZone(Math.round(hrPct * 100)) - 1
                ].color}">Z{activeZone(Math.round(hrPct * 100))}</span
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

    {#if open}
        <div
            class="rounded-lg border border-border bg-card p-3 space-y-3 shadow-sm"
        >
            <!-- Target type toggle -->
            <div
                class="flex rounded-md overflow-hidden border border-input text-xs font-medium"
            >
                <button
                    type="button"
                    class="flex-1 py-1.5 transition-colors {draftType ===
                    'pctMax'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-background text-muted-foreground hover:bg-muted'}"
                    onclick={() => (draftType = 'pctMax')}>% Max HR</button
                >
                <button
                    type="button"
                    class="flex-1 py-1.5 transition-colors {draftType ===
                    'pctLthr'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-background text-muted-foreground hover:bg-muted'}"
                    onclick={() => (draftType = 'pctLthr')}>% LTHR</button
                >
            </div>

            <!-- Zone buttons -->
            <div class="flex gap-1.5 justify-between">
                {#each HR_ZONES as z}
                    <button
                        type="button"
                        title="Z{z.num} {z.name} ({z.range})"
                        class="flex-1 h-8 rounded-full text-xs font-bold text-white transition-all focus:outline-none focus:ring-2 focus:ring-ring"
                        style="background: {z.color}; opacity: {activeZoneNum ===
                        z.num
                            ? 1
                            : 0.35}; transform: {activeZoneNum === z.num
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
                    value={draftPct}
                    min="50"
                    max="100"
                    oninput={handleDraftInput}
                    onchange={handleDraftInput}
                />
                <span class="text-xs text-muted-foreground shrink-0">%</span>
                {#if draftBpm !== null}
                    <span class="text-xs text-muted-foreground shrink-0"
                        >= {draftBpm} bpm</span
                    >
                {/if}
            </div>

            <!-- Actions -->
            <div class="flex gap-2">
                <button
                    type="button"
                    class="flex-1 px-3 py-1.5 text-xs font-medium bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors"
                    onclick={() => (open = false)}>Cancel</button
                >
                <button
                    type="button"
                    class="flex-1 px-3 py-1.5 text-xs font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                    onclick={confirm}>Set Target</button
                >
            </div>
        </div>
    {/if}
</div>
