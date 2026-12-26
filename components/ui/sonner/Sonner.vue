<script lang="ts" setup>
import { cn } from 'cn'
import { type ToasterProps, Toaster as Sonner } from 'vue-sonner'

const props = defineProps<ToasterProps>()
</script>

<template>
  <Sonner
    :class="cn('toaster group', props.class)"
    :style="{
      '--normal-bg': 'var(--popover)',
      '--normal-text': 'var(--popover-foreground)',
      '--normal-border': 'var(--border)',
      '--border-radius': 'var(--radius)',
      'fontFamily': 'inherit',
    }"
    v-bind="props"
  >
    <template #success-icon>
      <span
        aria-hidden="true"
        class="i-carbon-checkmark block size-4 text-primary"
      />
    </template>
    <template #info-icon>
      <span
        aria-hidden="true"
        class="i-carbon-information block size-4"
      />
    </template>
    <template #warning-icon>
      <span
        aria-hidden="true"
        class="i-carbon-warning-alt block size-4"
      />
    </template>
    <template #error-icon>
      <span
        aria-hidden="true"
        class="i-carbon-warning block size-4 text-destructive"
      />
    </template>
    <template #loading-icon>
      <div>
        <span
          aria-hidden="true"
          class="i-carbon-circle-dash block size-4 animate-spin"
        />
      </div>
    </template>
    <template #close-icon>
      <span
        aria-hidden="true"
        class="i-carbon-close block size-4"
      />
    </template>
  </Sonner>
</template>
