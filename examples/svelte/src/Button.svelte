<script lang="ts">
  let { initial = 0 }: { initial?: number } = $props();
  let clicks = $state(0);
</script>

<button data-cy="button" type="button" onclick={() => clicks++}>{initial + clicks}</button>
