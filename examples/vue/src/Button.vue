<script setup lang="ts">
import { ref } from 'vue';
const props = defineProps<{ initial?: number }>();
const count = ref(props.initial ?? 0);
</script>

<template>
  <button data-cy="button" type="button" @click="count++">{{ count }}</button>
</template>
