<script>
 let { key, value } = $props()
</script>
<div class="h-1/10 w-full flex items-center justify-around border-b-1">
    <div class="w-3/10">
    <p>{key}:</p>
    </div>
    <div class="w-5/10">
    <p>{value}</p>
    </div>
</div>
