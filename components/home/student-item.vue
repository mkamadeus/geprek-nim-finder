<script setup lang="ts">
interface Props {
  student: SearchResult
  isSpecial: boolean
}

const props = defineProps<Props>()
const settings = useSettings()

// The list is keyed by student, so an instance never changes to another prefix
const prefix = (props.student.majorID ?? props.student.tpbID).slice(0, 3)

// Not awaited at the top level: that would suspend the row and insert it without content
// Some students without a majorID have a tpbID that starts with a major code, so look in both
const origin = shallowRef<Ref<Major | Faculty | null>>()
Promise.all([useMajor(prefix as MajorID), useFaculty(prefix as FacultyID)])
  .then(([major, faculty]) => {
    origin.value = major.value ? major : faculty
  })
  .catch(error => console.error('Failed to load major or faculty name:', error))

const originLabel = computed(() => {
  // Year of admission, or of graduation for SBM if set
  const admissionYear = 2000 + Number.parseInt(props.student.tpbID.slice(3, 5), 10)
  const isShifted = settings.useSBMYear && ['190', '192', '197'].includes(prefix)
  const year = settings.showYear ? `${admissionYear + (isShifted ? 3 : 0)}` : ''

  const entry = origin.value?.value
  if (!entry) return year

  switch (settings.majorMode) {
    case 'SHORT':
      return `${entry.shortName}${year}`
    case 'BOTH':
      return `${entry.name} (${entry.shortName}${year})`
    default:
      return `${entry.name} ${year}`.trim()
  }
})

const { copyWithNotification } = useCopyNotification()
</script>

<template>
  <div
    bg="hover:gray-100/50 hover:dark:gray-700/50"
    p="y-1 x-2"
    m="y-0.5"
    min-h-13
    flex
    items-center
    justify-between
    rounded-lg
    space-x-2
  >
    <div min-w-0>
      <div
        text="sm md:base dark:gray-200"
        flex
        items-center
        font-medium
        space-x-2
      >
        <button
          type="button"
          text-left
          min-w-0
          break-words
          hover:animate-pulse
          title="Klik untuk menyalin nama"
          :class="{ 'dark:text-yellow-200 text-yellow-700': isSpecial }"
          @click="copyWithNotification(student.name, 'Nama')"
        >
          <HighlightedText
            :text="student.name"
            :ranges="student.highlights.name"
          />
        </button>
        <!-- A `text` attribute on a link sets HTMLAnchorElement.text and wipes its content -->
        <NuxtLink
          v-if="isSpecial"
          to="/help"
          class="text-xs text-teal-500 dark:text-teal-300"
          shrink-0
          title="Kontributor"
          aria-label="Kontributor"
        >
          <div class="i-carbon-star-filled" />
        </NuxtLink>
      </div>
      <div
        text="xs md:sm dark:gray-300"
        select-none
        font-300
        italic
      >
        {{ originLabel }}
      </div>
    </div>
    <div
      text="xs md:sm gray-500 dark:gray-300"
      flex="~ col"
      shrink-0
      select-none
    >
      <button
        v-if="student.majorID"
        type="button"
        hover:animate-pulse
        title="Klik untuk menyalin NIM jurusan"
        @click="copyWithNotification(student.majorID, 'NIM Jurusan')"
      >
        <HighlightedText
          :text="student.majorID"
          :ranges="student.highlights.majorID"
        />
      </button>
      <button
        type="button"
        hover:animate-pulse
        title="Klik untuk menyalin NIM TPB"
        @click="copyWithNotification(student.tpbID, 'NIM TPB')"
      >
        <HighlightedText
          :text="student.tpbID"
          :ranges="student.highlights.tpbID"
        />
      </button>
    </div>
  </div>
</template>
