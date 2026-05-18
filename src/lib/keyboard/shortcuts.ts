import {tinykeys} from 'tinykeys'
import {editor} from '$lib/state/editor.svelte'
import {createBlock} from '$lib/blocks'

export interface ShortcutDef {
    key: string
    label: string
    category: string
    action: () => void
}

function isInputFocused(): boolean {
    const el = document.activeElement
    if (!el) return false
    const tag = el.tagName.toLowerCase()
    return (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        (el as HTMLElement).isContentEditable
    )
}

function guard(fn: () => void): () => void {
    return () => {
        if (!isInputFocused()) fn()
    }
}

export const shortcutDefs: ShortcutDef[] = [
    // Block insertion
    {
        key: 's',
        label: 'Add Steady block',
        category: 'Insert',
        action: () => editor.addBlock(createBlock('steady')),
    },
    {
        key: 'r',
        label: 'Add Ramp block',
        category: 'Insert',
        action: () => editor.addBlock(createBlock('ramp')),
    },
    {
        key: 'i',
        label: 'Add Intervals block',
        category: 'Insert',
        action: () => editor.addBlock(createBlock('intervals')),
    },
    {
        key: 'f',
        label: 'Add Free Ride block',
        category: 'Insert',
        action: () => editor.addBlock(createBlock('free')),
    },
    {
        key: 'h',
        label: 'Add HR block',
        category: 'Insert',
        action: () => editor.addBlock(createBlock('hr')),
    },
    {
        key: 'w',
        label: 'Add Warmup (ramp up)',
        category: 'Insert',
        action: () =>
            editor.addBlock({
                ...createBlock('ramp'),
                fromPct: 0.4,
                toPct: 0.75,
                durationSec: 600,
            } as any),
    },
    {
        key: 'c',
        label: 'Add Cooldown (ramp down)',
        category: 'Insert',
        action: () =>
            editor.addBlock({
                ...createBlock('ramp'),
                fromPct: 0.7,
                toPct: 0.4,
                durationSec: 300,
            } as any),
    },

    // Navigation
    {
        key: 'j',
        label: 'Select next block',
        category: 'Navigate',
        action: () => editor.selectNext(),
    },
    {
        key: 'k',
        label: 'Select previous block',
        category: 'Navigate',
        action: () => editor.selectPrev(),
    },
    {
        key: 'ArrowRight',
        label: 'Select next block',
        category: 'Navigate',
        action: () => editor.selectNext(),
    },
    {
        key: 'ArrowLeft',
        label: 'Select previous block',
        category: 'Navigate',
        action: () => editor.selectPrev(),
    },

    // Reorder
    {
        key: 'Shift+j',
        label: 'Move block right',
        category: 'Edit',
        action: () => editor.moveSelected(1),
    },
    {
        key: 'Shift+k',
        label: 'Move block left',
        category: 'Edit',
        action: () => editor.moveSelected(-1),
    },
    {
        key: 'Shift+ArrowRight',
        label: 'Move block right',
        category: 'Edit',
        action: () => editor.moveSelected(1),
    },
    {
        key: 'Shift+ArrowLeft',
        label: 'Move block left',
        category: 'Edit',
        action: () => editor.moveSelected(-1),
    },

    // Actions
    {
        key: 'd',
        label: 'Duplicate block',
        category: 'Edit',
        action: () => editor.duplicateSelected(),
    },
    {
        key: 'Backspace',
        label: 'Delete block',
        category: 'Edit',
        action: () => editor.deleteSelected(),
    },
    {
        key: 'x',
        label: 'Delete block',
        category: 'Edit',
        action: () => editor.deleteSelected(),
    },
    {
        key: 'y',
        label: 'Copy block',
        category: 'Edit',
        action: () => editor.copySelected(),
    },
    {
        key: 'p',
        label: 'Paste block',
        category: 'Edit',
        action: () => editor.paste(),
    },

    // Nudge duration
    {
        key: '[',
        label: '−15s duration',
        category: 'Adjust',
        action: () => editor.nudgeDuration(-15),
    },
    {
        key: ']',
        label: '+15s duration',
        category: 'Adjust',
        action: () => editor.nudgeDuration(15),
    },
    {
        key: 'Shift+[',
        label: '−1min duration',
        category: 'Adjust',
        action: () => editor.nudgeDuration(-60),
    },
    {
        key: 'Shift+]',
        label: '+1min duration',
        category: 'Adjust',
        action: () => editor.nudgeDuration(60),
    },

    // Nudge power
    {
        key: '-',
        label: '−5% power',
        category: 'Adjust',
        action: () => editor.nudgePower(-0.05),
    },
    {
        key: '=',
        label: '+5% power',
        category: 'Adjust',
        action: () => editor.nudgePower(0.05),
    },

    // Jump to block
    {
        key: '1',
        label: 'Jump to block 1',
        category: 'Navigate',
        action: () => editor.selectByIndex(0),
    },
    {
        key: '2',
        label: 'Jump to block 2',
        category: 'Navigate',
        action: () => editor.selectByIndex(1),
    },
    {
        key: '3',
        label: 'Jump to block 3',
        category: 'Navigate',
        action: () => editor.selectByIndex(2),
    },
    {
        key: '4',
        label: 'Jump to block 4',
        category: 'Navigate',
        action: () => editor.selectByIndex(3),
    },
    {
        key: '5',
        label: 'Jump to block 5',
        category: 'Navigate',
        action: () => editor.selectByIndex(4),
    },
    {
        key: '6',
        label: 'Jump to block 6',
        category: 'Navigate',
        action: () => editor.selectByIndex(5),
    },
    {
        key: '7',
        label: 'Jump to block 7',
        category: 'Navigate',
        action: () => editor.selectByIndex(6),
    },
    {
        key: '8',
        label: 'Jump to block 8',
        category: 'Navigate',
        action: () => editor.selectByIndex(7),
    },
    {
        key: '9',
        label: 'Jump to block 9',
        category: 'Navigate',
        action: () => editor.selectByIndex(8),
    },
]

export function registerShortcuts(
    extraActions: {
        save?: () => void
        export?: () => void
        palette?: () => void
        help?: () => void
        settings?: () => void
        undo?: () => void
        redo?: () => void
    } = {},
): () => void {
    const bindings: Record<string, (e: KeyboardEvent) => void> = {}

    for (const def of shortcutDefs) {
        bindings[def.key] = e => {
            if (isInputFocused()) return
            e.preventDefault()
            def.action()
        }
    }

    // Meta shortcuts (work even in inputs for some)
    if (extraActions.save) {
        bindings['$mod+s'] = e => {
            e.preventDefault()
            extraActions.save!()
        }
    }
    if (extraActions.export) {
        bindings['$mod+e'] = e => {
            e.preventDefault()
            extraActions.export!()
        }
    }
    if (extraActions.palette) {
        bindings['$mod+k'] = e => {
            e.preventDefault()
            extraActions.palette!()
        }
    }
    if (extraActions.help) {
        bindings['Shift+?'] = e => {
            if (isInputFocused()) return
            e.preventDefault()
            extraActions.help!()
        }
    }
    if (extraActions.settings) {
        bindings['$mod+,'] = e => {
            e.preventDefault()
            extraActions.settings!()
        }
    }
    if (extraActions.undo) {
        bindings['$mod+z'] = e => {
            e.preventDefault()
            extraActions.undo!()
        }
    }
    if (extraActions.redo) {
        bindings['$mod+Shift+z'] = e => {
            e.preventDefault()
            extraActions.redo!()
        }
    }

    return tinykeys(window, bindings)
}
