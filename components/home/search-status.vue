<script setup lang="ts">
import { YEARS_WITHOUT_MAJORS } from '~/search/constants'

// const { t } = useI18n();
const search = useSearch()

const EXAMPLES = ['IF18', 'budi 2018', '13518']

const faculties = await useFaculties()
const majors = await useMajors()

const status = computed(() => {
  if (search.result.length !== 0) return 'showing'
  if (search.hasError) return 'error'
  if (!search.isSearchable) return 'idle'
  return search.isLoading || search.isTyping ? 'loading' : 'none'
})

// Majors in a year that has none yet never match, but their faculties do
const majorless = computed(() => {
  const { origins, years } = search.filters
  const year = years.find(year => YEARS_WITHOUT_MAJORS.includes(year))
  if (!year || !origins.some(id => majors.value?.[id])) return undefined

  const replacements = [...new Set(origins.map(id => majors.value?.[id]?.faculty ?? id))]
  return {
    year,
    origins: replacements,
    names: replacements.map(id => faculties.value?.[id]?.shortName ?? id).join(', '),
  }
})

function tryExample(example: string) {
  search.query = example
  search.search()
}
</script>

<template>
  <div
    mb-3
    role="status"
    aria-atomic="false"
  >
    <!-- WHEN SHOWING -->
    <div
      v-if="status === 'showing'"
      text="muted-foreground xs"
      flex="~"
      min-h-8
      items-center
      gap-2
    >
      <span>
        <strong class="text-sm font-semibold text-primary">{{ search.pagination.total }}</strong> hasil<template v-if="search.pagination.showing < search.pagination.total">
          · menampilkan {{ search.pagination.showing }}
        </template>
      </span>
      <UiSpinner
        v-if="search.isLoading"
        class="size-3.5"
      />
      <div
        flex="~"
        ml-auto
      >
        <HomeSearchSort />
        <HomeSearchShare />
      </div>
    </div>
    <!-- WHEN FAILED -->
    <UiEmpty
      v-else-if="status === 'error'"
      class="gap-2 p-4 md:p-4"
    >
      <UiEmptyMedia>
        <span class="i-carbon-warning-alt size-6 text-destructive" />
      </UiEmptyMedia>
      <UiEmptyDescription>Gagal memuat hasil.</UiEmptyDescription>
      <UiButton
        type="button"
        variant="outline"
        size="sm"
        @click="search.search()"
      >
        Coba lagi
      </UiButton>
    </UiEmpty>
    <!-- WHEN IDLE -->
    <div
      v-else-if="status === 'idle'"
      text="muted-foreground xs"
      flex="~ col"
      gap-3
    >
      <div
        flex="~ wrap"
        items-center
        gap-2
      >
        Coba cari:
        <UiButton
          v-for="example in EXAMPLES"
          :key="example"
          type="button"
          variant="outline"
          size="xs"
          class="border-primary/40 text-primary hover:bg-primary/10 hover:text-primary dark:border-primary/40 dark:bg-transparent dark:hover:bg-primary/10"
          @click="tryExample(example)"
        >
          {{ example }}
        </UiButton>
      </div>
      <div>
        v3.0.0-rc. Data kurang lengkap?
        <NuxtLink
          underline="~ dotted"
          cursor-pointer
          to="https://github.com/mkamadeus"
        >
          Hubungi pengembang.
        </NuxtLink>
      </div>
    </div>
    <!-- WHEN LOADING -->
    <div v-else-if="status === 'loading'">
      <span sr-only>Memuat...</span>
      <div aria-hidden="true">
        <div
          v-for="row in 5"
          :key="row"
          flex="~"
          items-center
          justify-between
          min-h-13
          my-1
          px-2
        >
          <div
            flex="~ col"
            gap-2
          >
            <UiSkeleton class="h-4 w-40 md:w-56" />
            <UiSkeleton class="h-3 w-28 md:w-36" />
          </div>
          <div
            flex="~ col"
            items-end
            gap-2
          >
            <UiSkeleton class="h-3 w-16" />
            <UiSkeleton class="h-3 w-16" />
          </div>
        </div>
      </div>
    </div>
    <!-- WHEN NO RESULT -->
    <UiEmpty
      v-else
      class="gap-2 p-4 md:p-4"
    >
      <UiEmptyMedia>
        <img
          src="/svg/chicken.svg"
          alt="geprek-icon"
          w="10"
          h="10"
          filter="~ grayscale-100"
          opacity-40
        >
      </UiEmptyMedia>
      <UiEmptyDescription>
        Tidak ditemukan apa-apa. Geprek lagi?
        <template v-if="majorless">
          <br>
          Angkatan {{ majorless.year }} belum punya jurusan.
        </template>
      </UiEmptyDescription>
      <div
        flex="~ wrap"
        justify-center
        gap-2
      >
        <UiButton
          v-if="majorless"
          type="button"
          size="sm"
          @click="search.setFilters({ origins: majorless.origins })"
        >
          Cari di {{ majorless.names }}
        </UiButton>
        <UiButton
          v-if="search.filterCount > 0"
          type="button"
          variant="outline"
          size="sm"
          @click="search.clearFilters()"
        >
          Hapus filter
        </UiButton>
      </div>
    </UiEmpty>
    <!-- HIDDEN BY THE YEAR LIMIT -->
    <div
      v-if="(status === 'showing' || status === 'none') && search.pagination.hidden > 0"
      text="muted-foreground xs"
      mt-1
      :class="{ 'text-center': status === 'none' }"
    >
      {{ search.pagination.hidden }} hasil disembunyikan oleh batas angkatan
      {{ search.searchSettings.yearLimit }}.
      <UiButton
        type="button"
        variant="link"
        size="xs"
        class="h-auto px-0"
        @click="search.showAllYears()"
      >
        Tampilkan
      </UiButton>
    </div>
  </div>
</template>
