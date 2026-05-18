export function formatDuration(sec: number): string {
    const h = Math.floor(sec / 3600)
    const m = Math.floor((sec % 3600) / 60)
    const s = sec % 60
    if (h > 0)
        return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    return `${m}:${String(s).padStart(2, '0')}`
}

export function parseDuration(input: string): number | null {
    // Accept mm:ss or h:mm:ss or just seconds
    const parts = input.split(':').map(p => parseInt(p, 10))
    if (parts.some(isNaN)) return null
    if (parts.length === 1) return parts[0]
    if (parts.length === 2) return parts[0] * 60 + parts[1]
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]
    return null
}

export function pctDisplay(pct: number): string {
    return `${Math.round(pct * 100)}%`
}

export function clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value))
}
