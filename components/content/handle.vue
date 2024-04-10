<script setup lang="ts">
interface Props {
  name: string
  nim: string
}

defineProps<Props>()

const store = useSearch()
const router = useRouter()

function redirectToNIM(nim: string) {
  store.query = nim
  store.search()
  router.replace('/')
}
</script>

<template>
  <span font-mono>
    <span>@</span>
    <span underline="~ dotted" cursor-pointer @click="redirectToNIM(nim)">{{ name }}</span>
  </span>
</template>
