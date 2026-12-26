<script setup lang="ts">
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from 'reka-ui'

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
  <DialogRoot v-model:open="isOpen">
    <DialogTrigger
      aria-label="Filter pencarian"
      bg="gray-200/70 dark:gray-700/70 hover:gray-200 hover:dark:gray-700"
      transition="~ duration-150"
      text="gray-500 dark:gray-500"
      outline="none focus-visible:2 focus-visible:teal-500"
      h-10
      w-10
      flex
      shrink-0
      items-center
      justify-center
      rounded-2
    >
      <div class="i-carbon-settings-adjust" />
    </DialogTrigger>
    <DialogPortal>
      <DialogOverlay
        fixed
        inset-0
        z-30
        bg="black/20"
      />
      <DialogContent
        pos="left-[50%] top-[50%]"
        max-h="85vh"
        max-w="450px"
        translate="x-[-50%] y-[-50%]"
        bg="white dark:gray-800"
        p="5"
        font="body"
        fixed
        z-50
        w="90%"
        overflow-y-auto
        rounded
        shadow
        focus:outline-none
      >
        <DialogTitle
          text="black dark:gray-100 lg"
          font="semibold"
        >
          Filter
        </DialogTitle>
        <DialogDescription
          text="gray-400 dark:gray-500 sm"
        >
          Filter pencarian berdasarkan jurusan, angkatan, dan lain-lain.
        </DialogDescription>
        <form
          mt-5
          space-y-4
          @submit.prevent="onSubmit"
        >
          <div space-y-1>
            <label
              for="filter-faculty"
              block
              text="sm gray-700 dark:gray-300"
            >Fakultas</label>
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
          </div>
          <div
            v-if="faculty"
            space-y-1
          >
            <label
              for="filter-major"
              block
              text="sm gray-700 dark:gray-300"
            >Jurusan (opsional)</label>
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
          </div>
          <div space-y-1>
            <label
              for="filter-year"
              block
              text="sm gray-700 dark:gray-300"
            >Tahun</label>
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
          </div>
          <div
            flex="~"
            justify-end
          >
            <UiButton
              type="submit"
              :disabled="!chip"
            >
              Tambahkan
            </UiButton>
          </div>
        </form>
        <DialogClose
          aria-label="Tutup"
          pos="absolute right-3 top-3"
          text="gray-500 dark:gray-300"
          bg="hover:gray-200 dark:hover:gray-700"
          outline="none focus-visible:2 focus-visible:teal-500"
          h-6
          w-6
          inline-flex
          items-center
          justify-center
          rounded-full
        >
          <div class="i-carbon-close" />
        </DialogClose>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
