import type {AthleteProfile} from '$lib/types/workout'

const STORAGE_KEY = 'workouter-athlete'

function loadFromStorage(): AthleteProfile {
    if (typeof window === 'undefined') return defaults()
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) return JSON.parse(raw)
    } catch {}
    return defaults()
}

function defaults(): AthleteProfile {
    return {ftpWatts: 200, hrMax: 185, lthr: 165, weightKg: 70, units: 'metric'}
}

class AthleteState {
    profile = $state<AthleteProfile>(loadFromStorage())

    private persist() {
        if (typeof window !== 'undefined') {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.profile))
        }
    }

    update(partial: Partial<AthleteProfile>) {
        this.profile = {...this.profile, ...partial}
        this.persist()
    }

    get hasSetFtp(): boolean {
        return this.profile.ftpWatts !== 200
    }
}

export const athlete = new AthleteState()
