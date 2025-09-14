<script>
 import StatusEntry from "./StatusEntry.svelte";

 let { selected_app } = $props()
</script>

<div class="h-9/10 w-1/2 bg-[#111] rounded-xl px-2 py-2 flex flex-col items-center">
    {#if selected_app?.details}
        <h1 class="text-white my-1">{`App Status for ${selected_app.app.name}`}</h1>
        <div class="h-full w-full rounded-xl border border-black px-4 py-4 text-white">
            <StatusEntry key="Uptime" value={selected_app.details.last_restart}/>
            <StatusEntry key="CPU Usage" value={selected_app.details.cpu} />
            <StatusEntry key="SSD Usage" value={selected_app.details.ssd} />
            <StatusEntry key="RAM Usage" value={selected_app.details.memory} />
            <StatusEntry key="Network Upload" value={selected_app.details.netIO.up} />
            <StatusEntry key="Network Download" value={selected_app.details.netIO.down} />
        </div>
    {/if}
</div>
