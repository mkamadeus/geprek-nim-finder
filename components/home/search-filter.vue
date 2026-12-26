<script setup lang="ts">
const search = useSearch()

const isOpen = ref(false)

const faculties = await useFaculties()
const majors = await useMajors()

const closeLabel = computed(() => {
  if (!search.isSearchable) return 'Tutup'
  return search.isLoading ? 'Memuat...' : `Lihat ${search.pagination.total} hasil`
})

// The button is outside the drawer, so it can't return focus to it itself
const trigger = useTemplateRef<ComponentPublicInstance>('trigger')
function focusTrigger() {
  trigger.value?.$el.focus()
}
</script>

<template>
  <!-- CSS picks one of the two, so the prerendered page doesn't jump -->
  <div class="hidden gap-2 sm:flex">
    <HomeOriginFilter
      :faculties="faculties ?? {}"
      :majors="majors ?? {}"
    />
    <HomeYearFilter />
  </div>
  <UiButton
    ref="trigger"
    type="button"
    variant="outline"
    class="px-3 font-normal sm:hidden"
    :aria-label="`Filter, ${search.filterCount} dipilih`"
    aria-haspopup="dialog"
    :aria-expanded="isOpen"
    @click="isOpen = true"
  >
    <span class="i-carbon-settings-adjust size-4" />
    Filter
    <UiBadge
      v-if="search.filterCount > 0"
      variant="secondary"
    >
      {{ search.filterCount }}
    </UiBadge>
  </UiButton>
  <ClientOnly>
    <UiDrawer v-model:open="isOpen">
      <UiDrawerContent @close-auto-focus.prevent="focusTrigger">
        <UiDrawerHeader>
          <UiDrawerTitle>Filter</UiDrawerTitle>
          <UiDrawerDescription>
            Pilih jurusan dan angkatan. Hasil langsung diperbarui.
          </UiDrawerDescription>
        </UiDrawerHeader>
        <div
          flex="~ col"
          gap-3
          px-4
        >
          <HomeOriginFilter
            is-full-width
            :faculties="faculties ?? {}"
            :majors="majors ?? {}"
          />
          <HomeYearFilter is-full-width />
        </div>
        <UiDrawerFooter>
          <UiButton
            type="button"
            @click="isOpen = false"
          >
            {{ closeLabel }}
          </UiButton>
        </UiDrawerFooter>
      </UiDrawerContent>
    </UiDrawer>
  </ClientOnly>
</template>
