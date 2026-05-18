<script lang="ts">
    import {onMount} from 'svelte'
    import {editor} from '$lib/state/editor.svelte'
    import {athlete} from '$lib/state/athlete.svelte'
    import {saveWorkout} from '$lib/db/db'
    import {parseZwo} from '$lib/import/zwo'
    import {registerShortcuts} from '$lib/keyboard/shortcuts'
    import {presets} from '$lib/presets'

    import BlockPalette from '$lib/components/BlockPalette.svelte'
    import Timeline from '$lib/components/Timeline.svelte'
    import WorkoutChart from '$lib/components/WorkoutChart.svelte'
    import Inspector from '$lib/components/Inspector.svelte'
    import CommandPalette from '$lib/components/CommandPalette.svelte'
    import ShortcutHelp from '$lib/components/ShortcutHelp.svelte'
    import SettingsDialog from '$lib/components/SettingsDialog.svelte'
    import ExportDialog from '$lib/components/ExportDialog.svelte'
    import LibraryDrawer from '$lib/components/LibraryDrawer.svelte'
    import KeyHints from '$lib/components/KeyHints.svelte'

    import {
        Settings,
        FileDown,
        FolderOpen,
        Plus,
        Sun,
        Moon,
        Keyboard,
    } from 'lucide-svelte'

    let showPalette = $state(false)
    let showHelp = $state(false)
    let showSettings = $state(false)
    let showExport = $state(false)
    let showLibrary = $state(false)
    let showPresetsMenu = $state(false)
    let darkMode = $state(false)

    onMount(() => {
        // Detect theme: check localStorage first, then system preference
        const stored = localStorage.getItem('workouter-theme')
        if (stored === 'dark') {
            darkMode = true
        } else if (stored === 'light') {
            darkMode = false
        } else {
            darkMode = window.matchMedia('(prefers-color-scheme: dark)').matches
        }
        document.documentElement.classList.toggle('dark', darkMode)

        const unsubscribe = registerShortcuts({
            save: handleSave,
            export: () => {
                showExport = true
            },
            palette: () => {
                showPalette = true
            },
            help: () => {
                showHelp = true
            },
            settings: () => {
                showSettings = true
            },
            undo: () => editor.undo(),
            redo: () => editor.redo(),
        })

        // Autosave draft every 2s
        let autosaveTimer: ReturnType<typeof setInterval>
        autosaveTimer = setInterval(() => {
            if (editor.workout.blocks.length > 0) {
                saveWorkout(editor.workout)
            }
        }, 2000)

        // Handle file drop for .zwo import
        function handleFileDrop(e: DragEvent) {
            e.preventDefault()
            const file = e.dataTransfer?.files[0]
            if (file && file.name.endsWith('.zwo')) {
                const reader = new FileReader()
                reader.onload = () => {
                    const workout = parseZwo(reader.result as string)
                    if (workout) editor.loadWorkout(workout)
                }
                reader.readAsText(file)
            }
        }
        function handleDragOver(e: DragEvent) {
            e.preventDefault()
        }

        window.addEventListener('drop', handleFileDrop)
        window.addEventListener('dragover', handleDragOver)

        return () => {
            unsubscribe()
            clearInterval(autosaveTimer)
            window.removeEventListener('drop', handleFileDrop)
            window.removeEventListener('dragover', handleDragOver)
        }
    })

    async function handleSave() {
        await saveWorkout(editor.workout)
    }

    function toggleTheme() {
        darkMode = !darkMode
        document.documentElement.classList.toggle('dark', darkMode)
        localStorage.setItem('workouter-theme', darkMode ? 'dark' : 'light')
    }

    function loadPreset(preset: (typeof presets)[0]) {
        editor.setBlocks(preset.blocks())
        editor.workout.name = preset.name
        editor.workout.description = preset.description
        showPresetsMenu = false
    }
</script>

<!-- Header -->
<header
    class="flex items-center justify-between px-4 py-2 border-b border-border bg-card shrink-0"
>
    <div class="flex items-center gap-3">
        <h1 class="text-base font-bold tracking-tight text-foreground">
            Workouter
        </h1>
        <input
            type="text"
            class="bg-transparent border-none text-sm font-medium text-foreground/80 focus:outline-none focus:text-foreground w-48 px-2 py-1 rounded hover:bg-muted transition-colors"
            bind:value={editor.workout.name}
            placeholder="Workout name..."
        />
    </div>

    <div class="flex items-center gap-1">
        <!-- Presets dropdown -->
        <div class="relative">
            <button
                type="button"
                class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md hover:bg-accent transition-colors"
                onclick={() => {
                    showPresetsMenu = !showPresetsMenu
                }}
            >
                <Plus class="w-3.5 h-3.5" />
                Templates
            </button>
            {#if showPresetsMenu}
                <div
                    class="absolute right-0 top-full mt-1 bg-popover border border-border rounded-lg shadow-lg p-1 w-56 z-40"
                    role="menu"
                    tabindex="-1"
                    onmouseleave={() => {
                        showPresetsMenu = false
                    }}
                >
                    {#each presets as preset}
                        <button
                            type="button"
                            class="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-accent transition-colors"
                            onclick={() => loadPreset(preset)}
                        >
                            <span class="font-medium">{preset.name}</span>
                            <span class="block text-xs text-muted-foreground"
                                >{preset.description}</span
                            >
                        </button>
                    {/each}
                </div>
            {/if}
        </div>

        <button
            type="button"
            class="p-2 rounded-md hover:bg-accent transition-colors"
            title="Library"
            onclick={() => {
                showLibrary = true
            }}
        >
            <FolderOpen class="w-4 h-4" />
        </button>
        <button
            type="button"
            class="p-2 rounded-md hover:bg-accent transition-colors"
            title="Export (⌘E)"
            onclick={() => {
                showExport = true
            }}
        >
            <FileDown class="w-4 h-4" />
        </button>
        <button
            type="button"
            class="p-2 rounded-md hover:bg-accent transition-colors"
            title="Shortcuts (?)"
            onclick={() => {
                showHelp = true
            }}
        >
            <Keyboard class="w-4 h-4" />
        </button>
        <button
            type="button"
            class="p-2 rounded-md hover:bg-accent transition-colors"
            title="Settings (⌘,)"
            onclick={() => {
                showSettings = true
            }}
        >
            <Settings class="w-4 h-4" />
        </button>
        <button
            type="button"
            class="p-2 rounded-md hover:bg-accent transition-colors"
            title="Toggle theme"
            onclick={toggleTheme}
        >
            {#if darkMode}
                <Sun class="w-4 h-4" />
            {:else}
                <Moon class="w-4 h-4" />
            {/if}
        </button>
    </div>
</header>

<!-- Main editor area -->
<main class="flex flex-1 min-h-0">
    <!-- Left: Block palette -->
    <BlockPalette />

    <!-- Center: Chart + Timeline -->
    <div class="flex-1 flex flex-col min-w-0 p-4 gap-4 overflow-y-auto">
        <!-- First-run banner -->
        {#if !athlete.hasSetFtp && editor.workout.blocks.length === 0}
            <div
                class="bg-primary/10 border border-primary/20 rounded-lg p-3 flex items-center justify-between"
            >
                <span class="text-sm text-foreground">
                    Set your FTP to see watts on the chart.
                </span>
                <button
                    type="button"
                    class="text-xs font-medium text-primary hover:underline"
                    onclick={() => {
                        showSettings = true
                    }}
                >
                    Set FTP →
                </button>
            </div>
        {/if}

        <WorkoutChart />
        <Timeline />
    </div>

    <!-- Right: Inspector -->
    <Inspector />
</main>

<!-- Key hints bar -->
<KeyHints />

<!-- Modals -->
<CommandPalette
    open={showPalette}
    onclose={() => {
        showPalette = false
    }}
    onsettings={() => {
        showSettings = true
    }}
    onexport={() => {
        showExport = true
    }}
    onlibrary={() => {
        showLibrary = true
    }}
/>
<ShortcutHelp
    open={showHelp}
    onclose={() => {
        showHelp = false
    }}
/>
<SettingsDialog
    open={showSettings}
    onclose={() => {
        showSettings = false
    }}
/>
<ExportDialog
    open={showExport}
    onclose={() => {
        showExport = false
    }}
/>
<LibraryDrawer
    open={showLibrary}
    onclose={() => {
        showLibrary = false
    }}
/>
