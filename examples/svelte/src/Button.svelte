<script lang="ts">
  let { initial = 4 }: { initial?: number } = $props();
  let clicks = $state(0);
</script>

<svelte:options customElement={{ tag: 'button-component', shadow: 'none' }} />

<button data-cy="button" type="button" onclick={() => clicks++}>{initial + clicks}</button>
