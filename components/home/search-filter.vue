<script setup lang="ts">
const search = useSearch()

const isOpen = ref(false)
const faculty = ref<FacultyID>()
const major = ref<MajorID>()
const year = ref<string>()

const faculties = await useFaculties()
const facultyOptions = computed(() => Object.values(faculties.value ?? {}))

const majors = await useMajors(faculty)
const majorOptions = computed(() => Object.values(majors.value ?? {}))

const years = ['17', '18', '19', '20', '21', '22', '23']

// the major is optional: without one, the chip covers the whole faculty
const chip = computed(() => {
  if (!faculty.value || !year.value) return undefined
  const code = major.value
    ? majors.value?.[major.value]?.shortName
    : faculties.value?.[faculty.value]?.shortName
  return code && `${code}${year.value}`
})

watch(faculty, () => {
  major.value = undefined
})

// start with an empty form every time
watch(isOpen, () => {
  if (!isOpen.value) return
  faculty.value = undefined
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
            <UiFieldLabel for="filter-faculty">
              Fakultas
            </UiFieldLabel>
            <UiSelect v-model="faculty">
              <UiSelectTrigger
                id="filter-faculty"
                class="w-full"
              >
                <UiSelectValue placeholder="Pilih fakultas..." />
              </UiSelectTrigger>
              <UiSelectContent class="max-h-[min(20rem,var(--reka-select-content-available-height))]">
                <UiSelectItem
                  v-for="{ id, name } in facultyOptions"
                  :key="id"
                  :value="id"
                >
                  {{ name }}
                </UiSelectItem>
              </UiSelectContent>
            </UiSelect>
          </UiField>
          <UiField v-if="faculty">
            <UiFieldLabel for="filter-major">
              Jurusan (opsional)
            </UiFieldLabel>
            <UiSelect
              :key="faculty"
              v-model="major"
            >
              <UiSelectTrigger
                id="filter-major"
                class="w-full"
              >
                <UiSelectValue placeholder="Pilih jurusan..." />
              </UiSelectTrigger>
              <UiSelectContent class="max-h-[min(20rem,var(--reka-select-content-available-height))]">
                <UiSelectItem
                  v-for="{ id, name } in majorOptions"
                  :key="id"
                  :value="id"
                >
                  {{ name }}
                </UiSelectItem>
              </UiSelectContent>
            </UiSelect>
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
