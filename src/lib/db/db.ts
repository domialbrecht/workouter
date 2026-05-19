import Dexie, {type EntityTable} from 'dexie'
import type {Workout} from '$lib/types/workout'

const db = new Dexie('WorkouterDB') as Dexie & {
    workouts: EntityTable<Workout, 'id'>
}

db.version(1).stores({
    workouts: 'id, name, updatedAt',
})

export async function saveWorkout(workout: Workout): Promise<void> {
    // Deep-clone to strip Svelte Proxy wrappers before writing to IDB
    const plain = JSON.parse(
        JSON.stringify({...workout, updatedAt: Date.now()}),
    )
    await db.workouts.put(plain)
}

export async function listWorkouts(): Promise<Workout[]> {
    return db.workouts.orderBy('updatedAt').reverse().toArray()
}

export async function loadWorkout(id: string): Promise<Workout | undefined> {
    return db.workouts.get(id)
}

export async function deleteWorkout(id: string): Promise<void> {
    await db.workouts.delete(id)
}

export async function duplicateWorkout(
    id: string,
): Promise<Workout | undefined> {
    const w = await db.workouts.get(id)
    if (!w) return undefined
    const {nanoid} = await import('nanoid')
    const clone: Workout = {
        ...JSON.parse(JSON.stringify(w)),
        id: nanoid(),
        name: `${w.name} (copy)`,
        createdAt: Date.now(),
        updatedAt: Date.now(),
    }
    await db.workouts.put(clone)
    return clone
}

export {db}
