<script setup lang="ts">
const search = useSearch()

const faculties = await useFaculties()
const majors = await useMajors()
</script>

<template>
  <!-- Closed at first: most searches need no filters. Chosen ones stay visible as chips -->
  <UiCollapsible>
    <div
      flex="~"
      gap-2
    >
      <!-- The search field, next to the button -->
      <slot />
      <UiCollapsibleTrigger as-child>
        <UiButton
          type="button"
          variant="outline"
          class="group/filter h-10 rounded-lg px-3 font-normal data-[state=open]:border-primary/50 data-[state=open]:bg-primary/10 data-[state=open]:text-primary dark:data-[state=open]:bg-primary/10"
          :class="{ 'border-primary/50 text-primary dark:border-primary/50': search.filterCount > 0 }"
          :aria-label="`Filter, ${search.filterCount} dipilih`"
        >
          <span class="i-carbon-settings-adjust size-4" />
          <span class="hidden sm:inline">Filter</span>
          <span class="i-carbon-chevron-down hidden size-4 opacity-50 sm:inline-block transition-transform group-data-[state=open]/filter:rotate-180" />
        </UiButton>
      </UiCollapsibleTrigger>
    </div>
    <UiCollapsibleContent>
      <div
        flex="~"
        gap-1
        pt-2
      >
        <HomeOriginFilter
          :faculties="faculties ?? {}"
          :majors="majors ?? {}"
        />
        <HomeYearFilter />
      </div>
    </UiCollapsibleContent>
  </UiCollapsible>
</template>
