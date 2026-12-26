<script setup lang="ts">
const search = useSearch()

const isOpen = ref(false)
// a faculty or a major, their ids never overlap
const origin = ref<FacultyID | MajorID>()
const year = ref<string>()

const faculties = await useFaculties()
const majors = await useMajors()

const groups = computed(() => Object.values(faculties.value ?? {}).map(faculty => ({
  faculty,
  majors: Object.values(majors.value ?? {}).filter(major => major.faculty === faculty.id),
})))

const years = ['17', '18', '19', '20', '21', '22', '23']

const selected = computed(() => {
  if (!origin.value) return undefined
  return majors.value?.[origin.value] ?? faculties.value?.[origin.value]
})

const chip = computed(() =>
  selected.value && year.value ? `${selected.value.shortName}${year.value}` : undefined,
)

// start with an empty form every time
watch(isOpen, () => {
  if (!isOpen.value) return
  origin.value = undefined
  year.value = undefined
})

function onSubmit() {
  if (!chip.value) return
  search.addChip(chip.value)
  isOpen.value = false
}
</script>

<template>
  <UiDialog v-model:open="isOpen">
    <UiDialogTrigger as-child>
      <UiButton
        variant="secondary"
        size="icon-lg"
        class="rounded-lg text-muted-foreground"
        aria-label="Filter pencarian"
      >
        <span class="i-carbon-settings-adjust size-4" />
      </UiButton>
    </UiDialogTrigger>
    <UiDialogContent class="max-h-[85vh] overflow-y-auto sm:max-w-md">
      <UiDialogHeader>
        <UiDialogTitle>Filter</UiDialogTitle>
        <UiDialogDescription>
          Filter pencarian berdasarkan jurusan, angkatan, dan lain-lain.
        </UiDialogDescription>
      </UiDialogHeader>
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
                      :text-value="`${faculty.name} ${faculty.shortName}`"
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
    </UiDialogContent>
  </UiDialog>
</template>
