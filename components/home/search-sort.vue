<script setup lang="ts">
const search = useSearch()

const sorts: { value: SearchSort, label: string }[] = [
  { value: 'relevance', label: 'Relevansi' },
  { value: 'name', label: 'Nama A–Z' },
  { value: 'nim', label: 'NIM' },
  { value: 'newest', label: 'Angkatan terbaru' },
  { value: 'oldest', label: 'Angkatan terlama' },
]

function setSort(value: unknown) {
  search.setSort(value as SearchSort)
}
</script>

<template>
  <UiSelect
    :model-value="search.sort"
    @update:model-value="setSort"
  >
    <UiSelectTrigger
      size="sm"
      class="border-transparent bg-transparent px-2 text-xs shadow-none hover:bg-accent dark:bg-transparent"
      aria-label="Urutkan hasil"
    >
      <UiSelectValue />
    </UiSelectTrigger>
    <UiSelectContent>
      <UiSelectItem
        v-for="{ value, label } in sorts"
        :key="value"
        :value="value"
      >
        {{ label }}
      </UiSelectItem>
    </UiSelectContent>
  </UiSelect>
</template>
