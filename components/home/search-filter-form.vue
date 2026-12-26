<script setup lang="ts">
interface Props {
  faculties: Record<string, Faculty>
  majors: Record<string, Major>
}

// Don't await in here: async setup inside a dialog or drawer would suspend the page
const props = defineProps<Props>()
const emit = defineEmits<{ submit: [chip: string] }>()

// a faculty or a major, their ids never overlap
const origin = ref<FacultyID | MajorID>()
const year = ref<string>()

const groups = computed(() => Object.values(props.faculties).map(faculty => ({
  faculty,
  majors: Object.values(props.majors).filter(major => major.faculty === faculty.id),
})))

const years = ['17', '18', '19', '20', '21', '22', '23']

const selected = computed(() => {
  if (!origin.value) return undefined
  return props.majors[origin.value] ?? props.faculties[origin.value]
})

const chip = computed(() =>
  selected.value && year.value ? `${selected.value.shortName}${year.value}` : undefined,
)

function onSubmit() {
  if (chip.value) emit('submit', chip.value)
}
</script>

<template>
  <form @submit.prevent="onSubmit">
    <UiFieldGroup class="gap-4">
      <UiField>
        <UiFieldLabel for="filter-origin">
          Fakultas atau jurusan
        </UiFieldLabel>
        <UiCombobox v-model="origin">
          <UiComboboxAnchor class="w-full">
            <UiComboboxTrigger
              as-child
              :aria-label="`Fakultas atau jurusan: ${selected?.name ?? 'belum dipilih'}`"
            >
              <UiButton
                id="filter-origin"
                type="button"
                variant="outline"
                class="w-full justify-between font-normal"
              >
                <span class="truncate">{{ selected?.name ?? 'Pilih fakultas atau jurusan...' }}</span>
                <span class="i-carbon-chevron-down size-4 opacity-50" />
              </UiButton>
            </UiComboboxTrigger>
          </UiComboboxAnchor>
          <UiComboboxList class="w-(--reka-combobox-trigger-width)">
            <!-- An empty display value: otherwise the raw id is filled in and filters the list -->
            <UiComboboxInput
              placeholder="Cari..."
              :display-value="() => ''"
            />
            <UiComboboxViewport>
              <UiComboboxEmpty>Tidak ditemukan.</UiComboboxEmpty>
              <UiComboboxGroup
                v-for="{ faculty, majors: items } in groups"
                :key="faculty.id"
                :heading="faculty.name"
              >
                <UiComboboxItem
                  :value="faculty.id"
                  :text-value="`Semua ${faculty.shortName} ${faculty.name}`"
                >
                  Semua {{ faculty.shortName }}
                  <UiComboboxItemIndicator>
                    <span class="i-carbon-checkmark block size-4" />
                  </UiComboboxItemIndicator>
                </UiComboboxItem>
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
              </UiComboboxGroup>
            </UiComboboxViewport>
          </UiComboboxList>
        </UiCombobox>
      </UiField>
      <UiField>
        <UiFieldLabel for="filter-year">
          Tahun
        </UiFieldLabel>
        <UiSelect v-model="year">
          <UiSelectTrigger
            id="filter-year"
            class="w-full"
          >
            <UiSelectValue placeholder="Pilih angkatan..." />
          </UiSelectTrigger>
          <UiSelectContent class="max-h-[min(20rem,var(--reka-select-content-available-height))]">
            <UiSelectItem
              v-for="value in years"
              :key="value"
              :value="value"
            >
              20{{ value }}
            </UiSelectItem>
          </UiSelectContent>
        </UiSelect>
      </UiField>
      <UiButton
        type="submit"
        class="self-end"
        :disabled="!chip"
      >
        Tambahkan
      </UiButton>
    </UiFieldGroup>
  </form>
</template>
