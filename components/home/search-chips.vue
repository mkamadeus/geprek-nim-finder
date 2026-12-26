<script setup lang="ts">
const search = useSearch()

const faculties = await useFaculties()
const majors = await useMajors()

interface Chip {
  key: OriginID | number
  label: string
  title?: string
  remove: () => void
}

const chips = computed<Chip[]>(() => {
  const { origins, years } = search.filters
  return [
    ...origins.map(id => {
      const origin = majors.value?.[id] ?? faculties.value?.[id]
      return {
        key: id,
        label: origin?.shortName ?? id,
        title: origin?.name,
        remove: () => search.setFilters({ origins: origins.filter(other => other !== id) }),
      }
    }),
    ...years.map(year => ({
      key: year,
      label: `${year}`,
      remove: () => search.setFilters({ years: years.filter(other => other !== year) }),
    })),
  ]
})
</script>

<template>
  <UiTooltipProvider>
    <TransitionGroup
      tag="div"
      flex="~ wrap"
      empty:hidden
      items-center
      gap-2
      name="chip-list"
    >
      <!-- The wrappers are what gets animated, a tooltip has no element of its own -->
      <div
        v-for="chip in chips"
        :key="chip.key"
      >
        <UiTooltip :disabled="!chip.title">
          <UiTooltipTrigger as-child>
            <UiBadge
              variant="secondary"
              as="button"
              type="button"
              :aria-label="`Hapus filter ${chip.label}`"
              class="cursor-pointer rounded-lg py-1 font-semibold hover:bg-accent lg:text-sm"
              @click="chip.remove"
            >
              {{ chip.label }}
              <span class="i-carbon-close size-3.5" />
            </UiBadge>
          </UiTooltipTrigger>
          <UiTooltipContent>{{ chip.title }}</UiTooltipContent>
        </UiTooltip>
      </div>
      <div
        v-if="chips.length > 1"
        key="clear"
      >
        <UiButton
          type="button"
          variant="ghost"
          size="xs"
          @click="search.clearFilters()"
        >
          Hapus semua
        </UiButton>
      </div>
    </TransitionGroup>
  </UiTooltipProvider>
</template>

<style>
.chip-list-enter-active, .chip-list-leave-active {
  transition: all 0.2s;
}
.chip-list-enter-from, .chip-list-leave-to {
  opacity: 0;
  transform: scale(0);
}
</style>
