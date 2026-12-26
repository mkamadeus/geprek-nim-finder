<script setup lang="ts">
const search = useSearch()

const isOpen = ref(false)
const isDesktop = useMediaQuery('(min-width: 640px)')

const faculties = await useFaculties()
const majors = await useMajors()

function onSubmit(chip: string) {
  search.addChip(chip)
  isOpen.value = false
}

// The button is outside the dialog and the drawer, so they can't return focus to it themselves
const trigger = useTemplateRef<ComponentPublicInstance>('trigger')
function focusTrigger() {
  trigger.value?.$el.focus()
}
</script>

<template>
  <UiButton
    ref="trigger"
    variant="secondary"
    size="icon-lg"
    class="rounded-lg text-muted-foreground"
    aria-label="Filter pencarian"
    aria-haspopup="dialog"
    :aria-expanded="isOpen"
    @click="isOpen = true"
  >
    <span class="i-carbon-settings-adjust size-4" />
  </UiButton>
  <ClientOnly>
    <UiDialog
      v-if="isDesktop"
      v-model:open="isOpen"
    >
      <UiDialogContent
        class="max-h-[85vh] overflow-y-auto sm:max-w-md"
        @close-auto-focus.prevent="focusTrigger"
      >
        <UiDialogHeader>
          <UiDialogTitle>Filter</UiDialogTitle>
          <UiDialogDescription>
            Filter pencarian berdasarkan jurusan, angkatan, dan lain-lain.
          </UiDialogDescription>
        </UiDialogHeader>
        <HomeSearchFilterForm
          :faculties="faculties ?? {}"
          :majors="majors ?? {}"
          @submit="onSubmit"
        />
      </UiDialogContent>
    </UiDialog>
    <UiDrawer
      v-else
      v-model:open="isOpen"
    >
      <UiDrawerContent @close-auto-focus.prevent="focusTrigger">
        <UiDrawerHeader>
          <UiDrawerTitle>Filter</UiDrawerTitle>
          <UiDrawerDescription>
            Filter pencarian berdasarkan jurusan, angkatan, dan lain-lain.
          </UiDrawerDescription>
        </UiDrawerHeader>
        <HomeSearchFilterForm
          class="overflow-y-auto px-4 pb-6"
          :faculties="faculties ?? {}"
          :majors="majors ?? {}"
          @submit="onSubmit"
        />
      </UiDrawerContent>
    </UiDrawer>
  </ClientOnly>
</template>
