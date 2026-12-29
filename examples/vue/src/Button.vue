<script setup lang="ts">
import { ref } from 'vue';
const props = withDefaults(defineProps<{ initial?: number }>(), { initial: 4 });
const count = ref(props.initial);
</script>

<template>
  <button data-cy="button" type="button" @click="count++">{{ count }}</button>
</template>
