declare module 'tinykeys' {
    export function tinykeys(
        target: Window | HTMLElement,
        bindings: Record<string, (e: KeyboardEvent) => void>,
    ): () => void
}
