<script lang="ts">
  let count = $state(0);
</script>

<button data-cy="counter" type="button" onclick={() => count++}>Count: {count}</button>
