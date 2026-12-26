<script setup lang="ts">
import { SBM_CODES, SBM_YEAR_OFFSET } from '~/search/constants'
import { getStudentYear } from '~/search/student'

interface Props {
  student: SearchResult
  isSpecial: boolean
}

const props = defineProps<Props>()
const settings = useSettings()
const search = useSearch()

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
  const isShifted = search.searchSettings.useSBMYear && SBM_CODES.includes(prefix)
  const displayedYear = getStudentYear(props.student) + (isShifted ? SBM_YEAR_OFFSET : 0)
  const year = settings.showYear ? `${displayedYear}` : ''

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

const highlights = computed<SearchResult['highlights']>(() =>
  settings.showHighlights ? props.student.highlights : { name: [], tpbID: [], majorID: [] },
)

const { copyWithNotification } = useCopyNotification()
</script>

<template>
  <UiItem class="my-0.5 min-h-13 flex-nowrap justify-between gap-2 rounded-lg px-2 py-1 hover:bg-primary/5">
    <UiItemContent class="min-w-0 gap-0">
      <UiItemTitle class="w-auto text-sm md:text-base">
        <button
          type="button"
          class="group/copy inline-flex min-w-0 items-center gap-1 text-left"
          title="Klik untuk menyalin nama"
          :class="{ 'dark:text-yellow-200 text-yellow-700': isSpecial }"
          @click="copyWithNotification(student.name, 'Nama')"
        >
          <!-- One element, so that the parts of a name don't become separate flex items -->
          <span
            min-w-0
            break-words
          >
            <HighlightedText
              :text="student.name"
              :ranges="highlights.name"
            />
          </span>
          <span
            aria-hidden="true"
            class="i-carbon-copy size-3 shrink-0 text-primary opacity-0 transition-opacity group-hover/copy:opacity-100 group-focus-visible/copy:opacity-100"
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
      </UiItemTitle>
      <UiItemDescription class="line-clamp-none text-xs font-300 select-none md:text-sm">
        {{ originLabel }}
      </UiItemDescription>
    </UiItemContent>
    <UiItemActions class="shrink-0 flex-col items-end gap-0 text-xs text-muted-foreground select-none md:text-sm">
      <div
        v-if="student.majorID"
        flex="~"
        items-center
        gap-2
      >
        <span
          text-xs
        >Jurusan</span>
        <button
          type="button"
          class="group/copy inline-flex items-center gap-1"
          title="Klik untuk menyalin NIM jurusan"
          @click="copyWithNotification(student.majorID, 'NIM Jurusan')"
        >
          <span
            aria-hidden="true"
            class="i-carbon-copy size-3 shrink-0 text-primary opacity-0 transition-opacity group-hover/copy:opacity-100 group-focus-visible/copy:opacity-100"
          />
          <span>
            <HighlightedText
              :text="student.majorID"
              :ranges="highlights.majorID"
            />
          </span>
        </button>
      </div>
      <div
        flex="~"
        items-center
        gap-2
      >
        <span
          text-xs
        >TPB</span>
        <button
          type="button"
          class="group/copy inline-flex items-center gap-1"
          title="Klik untuk menyalin NIM TPB"
          @click="copyWithNotification(student.tpbID, 'NIM TPB')"
        >
          <span
            aria-hidden="true"
            class="i-carbon-copy size-3 shrink-0 text-primary opacity-0 transition-opacity group-hover/copy:opacity-100 group-focus-visible/copy:opacity-100"
          />
          <span>
            <HighlightedText
              :text="student.tpbID"
              :ranges="highlights.tpbID"
            />
          </span>
        </button>
      </div>
    </UiItemActions>
  </UiItem>
</template>
