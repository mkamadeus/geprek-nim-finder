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
      text="center gray-400/70 xs"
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
      text="center gray-400/70 xs"
      italic
    >
      Menunjukkan {{ search.pagination.showing }}
      dari {{ search.pagination.total }}
      hasil.
    </div>
    <!-- WHEN NO RESULT -->
    <div
      v-else-if="status === 'none'"
      text="center gray-400/70 xs"
      flex="~ col"
      items-center
      justify-center
      italic
      space-y-2
    >
      <div>Tidak ditemukan apa-apa. Geprek lagi?</div>
      <NuxtImg
        src="/svg/chicken.svg"
        alt="geprek-icon"
        w="10"
        h="10"
        filter="~ grayscale-100"
        text-center
        opacity-20
      />
    </div>
    <!-- WHEN FAILED -->
    <div
      v-else-if="status === 'error'"
      text="center gray-400/70 xs"
      italic
    >
      Gagal memuat hasil. Coba lagi.
    </div>
    <!-- WHEN LOADING -->
    <div
      v-else
      text="center gray-400/70 xs"
      italic
    >
      Memuat...
    </div>
  </div>
</template>
