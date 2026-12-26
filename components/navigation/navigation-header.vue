<script setup lang="ts">
interface Props {
  title: string
  subtitle: string
}

defineProps<Props>()
</script>

<template>
  <header
    m="y-6 b-8"
    w-full
  >
    <div
      flex="~ col lg:row"
      justify-between
      items="center lg:end"
      gap-y-2
    >
      <div
        flex="~ col"
        items="center lg:start"
      >
        <h1
          flex="~"
          font="800"
          text="2xl center primary"
          items-center
          space-x-3
        >
          {{ title }}
        </h1>
        <p
          text="sm md:base muted-foreground"
          italic
        >
          {{ subtitle }}
        </p>
      </div>
      <NavigationBar />
    </div>
  </header>
</template>
