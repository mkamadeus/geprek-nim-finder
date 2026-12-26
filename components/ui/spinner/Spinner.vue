<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from 'cn'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()
</script>

<template>
  <!-- Decorative: visible text always accompanies it -->
  <span
    aria-hidden="true"
    :class="cn('i-carbon-circle-dash block size-4 animate-spin', props.class)"
  />
</template>
