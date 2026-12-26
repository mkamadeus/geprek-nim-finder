<script setup lang="ts">
// const { t } = useI18n();
const search = useSearch()

const status = computed(() => {
  if (search.isLoading) return 'loading'
  if (search.hasError) return 'error'
  if (search.result.length !== 0) return 'showing'
  if (!search.isSearchable) return 'idle'
  return search.isTyping ? 'loading' : 'none'
})
</script>

<template>
  <div
    mb-3
    role="status"
  >
    <!-- WHEN IDLE -->
    <div
      v-if="status === 'idle'"
      text="center muted-foreground xs"
      flex="~ col"
      items-center
      justify-center
      italic
    >
      <div>Hasil pencarian akan keluar di sini. v3.0.0-rc.</div>
      <div>
        Data kurang lengkap?
        <NuxtLink
          underline="~ dotted"
          cursor-pointer
          to="https://github.com/mkamadeus"
        >
          Hubungi pengembang.
        </NuxtLink>
      </div>
    </div>
    <!-- WHEN SHOWING -->
    <div
      v-else-if="status === 'showing'"
      text="center muted-foreground xs"
      italic
    >
      Menunjukkan {{ search.pagination.showing }}
      dari {{ search.pagination.total }}
      hasil.
    </div>
    <!-- WHEN NO RESULT -->
    <UiEmpty
      v-else-if="status === 'none'"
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
      <UiEmptyDescription>Tidak ditemukan apa-apa. Geprek lagi?</UiEmptyDescription>
    </UiEmpty>
    <!-- WHEN FAILED -->
    <UiEmpty
      v-else-if="status === 'error'"
      class="gap-2 p-4 md:p-4"
    >
      <UiEmptyMedia>
        <span class="i-carbon-warning-alt size-6 text-destructive" />
      </UiEmptyMedia>
      <UiEmptyDescription>Gagal memuat hasil. Coba lagi.</UiEmptyDescription>
    </UiEmpty>
    <!-- WHEN LOADING -->
    <div
      v-else
      text="muted-foreground xs"
      flex="~"
      items-center
      justify-center
      gap-2
      italic
    >
      <UiSpinner class="size-3.5" />
      Memuat...
    </div>
  </div>
</template>
