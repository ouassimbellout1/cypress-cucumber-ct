<script setup lang="ts">
import { ref } from 'vue';
const count = ref(0);
</script>

<template>
  <button data-cy="counter" type="button" @click="count++">Count: {{ count }}</button>
</template>
