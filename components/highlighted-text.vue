<script setup lang="ts">
interface Props {
  text: string
  ranges: TextRange[]
}

const props = defineProps<Props>()

// The ranges are sorted and don't overlap
const segments = computed(() => {
  const result: { text: string, isMatch: boolean }[] = []
  let position = 0
  for (const [start, end] of props.ranges) {
    if (start > position) result.push({ text: props.text.slice(position, start), isMatch: false })
    result.push({ text: props.text.slice(start, end), isMatch: true })
    position = end
  }
  if (position < props.text.length) result.push({ text: props.text.slice(position), isMatch: false })
  return result
})
</script>

<template>
  <!-- v-text, because line breaks around the text would show up as spaces -->
  <template
    v-for="(segment, index) in segments"
    :key="index"
  >
    <mark
      v-if="segment.isMatch"
      class="rounded-sm bg-teal-200/70 text-inherit dark:bg-teal-500/40"
      v-text="segment.text"
    />
    <span
      v-else
      v-text="segment.text"
    />
  </template>
</template>
