<script setup lang="ts">
const model = defineModel<boolean>({ required: true })
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="model"
    block
    h-6
    w-12
    shrink-0
    cursor-pointer
    rounded-full
    p-1
    transition-all
    outline="focus-visible:~ focus-visible:2 focus-visible:offset-2 focus-visible:teal-500"
    :class="model ? 'bg-teal-500' : 'dark:bg-gray-700 bg-gray-300'"
    @click="model = !model"
  >
    <span
      block
      h-4
      w-4
      rounded-full
      bg-gray-100
      shadow
      transition="all ease-out"
      transform="~"
      :class="model ? 'translate-x-6' : 'translate-x-0'"
    />
  </button>
</template>
