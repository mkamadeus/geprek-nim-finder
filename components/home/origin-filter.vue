<script setup lang="ts">
interface Props {
  faculties: Record<string, Faculty>
  majors: Record<string, Major>
  isFullWidth?: boolean
}

// Don't await in here: async setup inside a drawer would suspend the page
const props = defineProps<Props>()
const search = useSearch()

const count = computed(() => search.filters.origins.length)

const groups = computed(() => Object.values(props.faculties).map(faculty => ({
  faculty,
  majors: Object.values(props.majors).filter(major => major.faculty === faculty.id),
})))

function setOrigins(origins: unknown) {
  search.setFilters({ origins: origins as OriginID[] })
}
</script>

<template>
  <UiCombobox
    multiple
    :model-value="search.filters.origins"
    @update:model-value="setOrigins"
  >
    <UiComboboxAnchor :class="isFullWidth ? 'w-full' : 'w-auto'">
      <UiComboboxTrigger
        as-child
        :aria-label="`Filter fakultas atau jurusan, ${count} dipilih`"
      >
        <UiButton
          type="button"
          variant="outline"
          class="px-3 font-normal"
          :class="{ 'w-full': isFullWidth }"
        >
          Jurusan
          <UiBadge
            v-if="count > 0"
            variant="secondary"
          >
            {{ count }}
          </UiBadge>
          <span class="i-carbon-chevron-down ml-auto size-4 opacity-50" />
        </UiButton>
      </UiComboboxTrigger>
    </UiComboboxAnchor>
    <UiComboboxList
      align="start"
      :class="isFullWidth ? 'w-(--reka-combobox-trigger-width)' : 'w-80'"
    >
      <UiComboboxInput placeholder="Cari fakultas atau jurusan..." />
      <UiComboboxViewport>
        <UiComboboxEmpty>Tidak ditemukan.</UiComboboxEmpty>
        <UiComboboxGroup
          v-for="{ faculty, majors: items } in groups"
          :key="faculty.id"
          :heading="faculty.name"
        >
          <UiComboboxItem
            v-for="major in items"
            :key="major.id"
            :value="major.id"
            :text-value="`${major.name} ${major.shortName}`"
          >
            {{ major.name }}
            <UiComboboxItemIndicator>
              <span class="i-carbon-checkmark block size-4" />
            </UiComboboxItemIndicator>
          </UiComboboxItem>
          <!-- Last, so that Enter after typing a major's name picks the major -->
          <UiComboboxItem
            :value="faculty.id"
            :text-value="`Semua ${faculty.shortName} ${faculty.name}`"
          >
            Semua {{ faculty.shortName }}
            <UiComboboxItemIndicator>
              <span class="i-carbon-checkmark block size-4" />
            </UiComboboxItemIndicator>
          </UiComboboxItem>
        </UiComboboxGroup>
      </UiComboboxViewport>
    </UiComboboxList>
  </UiCombobox>
</template>
