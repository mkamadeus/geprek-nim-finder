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

const years = ['2017', '2018', '2019', '2020', '2021', '2022', '2023']
const yearValues = ['17', '18', '19', '20', '21', '22', '23']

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
        z-100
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
          <label
            block
            space-y-1
          >
            <span
              block
              text="sm gray-700 dark:gray-300"
            >Fakultas</span>
            <Dropdown
              v-model="faculty"
              placeholder="Pilih fakultas..."
              :options="facultyOptions.map(({ name }) => name)"
              :values="facultyOptions.map(({ id }) => id)"
            />
          </label>
          <label
            v-if="faculty"
            block
            space-y-1
          >
            <span
              block
              text="sm gray-700 dark:gray-300"
            >Jurusan (opsional)</span>
            <Dropdown
              :key="faculty"
              v-model="major"
              placeholder="Pilih jurusan..."
              :options="majorOptions.map(({ name }) => name)"
              :values="majorOptions.map(({ id }) => id)"
            />
          </label>
          <label
            block
            space-y-1
          >
            <span
              block
              text="sm gray-700 dark:gray-300"
            >Tahun</span>
            <Dropdown
              v-model="year"
              placeholder="Pilih angkatan..."
              :options="years"
              :values="yearValues"
            />
          </label>
          <div
            flex="~"
            justify-end
          >
            <button
              type="submit"
              :disabled="!chip"
              bg="teal-500 enabled:hover:teal-600"
              text="white"
              outline="none focus-visible:2 focus-visible:offset-2 focus-visible:teal-500"
              disabled:cursor-not-allowed
              disabled:opacity-50
              h-10
              inline-flex
              items-center
              justify-center
              rounded-full
              p="x-5"
            >
              Tambahkan
            </button>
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
