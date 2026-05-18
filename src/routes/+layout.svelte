<script lang="ts">
    import '../app.css'
    import favicon from '$lib/assets/favicon.svg'

    let {children} = $props()
</script>

<svelte:head>
    <link rel="icon" href={favicon} />
    <title>Workouter — Cycling Workout Planner</title>
    <meta
        name="description"
        content="Build structured cycling workouts with drag-and-drop blocks and export to .zwo files for Zwift."
    />
</svelte:head>

<div class="h-screen flex flex-col overflow-hidden">
    {@render children()}
</div>
