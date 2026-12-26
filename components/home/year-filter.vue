<script setup lang="ts">
import { ADMISSION_YEARS, SBM_YEAR_OFFSET } from '~/search/constants'

const search = useSearch()

const count = computed(() => search.filters.years.length)

const years = computed(() => {
  const last = ADMISSION_YEARS.at(-1)!
  const sbmYears = search.searchSettings.useSBMYear
    ? Array.from({ length: SBM_YEAR_OFFSET }, (_, i) => last + i + 1)
    : []
  return [...ADMISSION_YEARS, ...sbmYears].reverse()
})

function setYears(years: unknown) {
  search.setFilters({ years: years as number[] })
}
</script>

<template>
  <UiSelect
    multiple
    :model-value="search.filters.years"
    @update:model-value="setYears"
  >
    <UiSelectTrigger
      size="sm"
      class="border-transparent bg-transparent px-2 text-muted-foreground shadow-none hover:bg-accent hover:text-accent-foreground data-[state=open]:bg-accent dark:bg-transparent"
      :class="{ 'text-primary hover:text-primary': count > 0 }"
      :aria-label="`Filter angkatan, ${count} dipilih`"
    >
      Angkatan
    </UiSelectTrigger>
    <UiSelectContent class="max-h-[min(20rem,var(--reka-select-content-available-height))]">
      <UiSelectItem
        v-for="year in years"
        :key="year"
        :value="year"
      >
        {{ year }}
      </UiSelectItem>
    </UiSelectContent>
  </UiSelect>
</template>
