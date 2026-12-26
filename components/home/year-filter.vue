<script setup lang="ts">
import { ADMISSION_YEARS, SBM_YEAR_OFFSET } from '~/search/constants'

interface Props {
  isFullWidth?: boolean
}

defineProps<Props>()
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
      class="data-[placeholder]:text-foreground"
      :class="{ 'w-full': isFullWidth }"
      :aria-label="`Filter angkatan, ${count} dipilih`"
    >
      <span
        flex="~"
        items-center
        gap-2
      >
        Angkatan
        <UiBadge
          v-if="count > 0"
          variant="secondary"
        >
          {{ count }}
        </UiBadge>
      </span>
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
