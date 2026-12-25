<script setup lang="ts">
const { notifications, removeNotification } = useCopyNotification()
</script>

<template>
  <div
    fixed
    top-4
    right-4
    z-50
    class="max-w-[calc(100vw-2rem)]"
    pointer-events-none
    aria-live="polite"
  >
    <TransitionGroup
      tag="div"
      flex="~ col"
      items-end
      gap-2
      enter-active-class="transition-all duration-300 ease-out"
      enter-from-class="opacity-0 translate-x-full scale-90"
      leave-active-class="transition-all duration-200 ease-in"
      leave-to-class="opacity-0 translate-x-full scale-90"
      move-class="transition-transform duration-200 ease-out"
    >
      <!-- No transition utility on the toast itself: it would override the ones above -->
      <div
        v-for="notification in notifications"
        :key="notification.id"
        bg="teal-700 hover:teal-800"
        text="white sm"
        p="x-4 y-3"
        rounded-lg
        shadow-lg
        flex
        items-center
        space-x-3
        pointer-events-auto
        cursor-pointer
        hover:shadow-xl
        @click="removeNotification(notification.id)"
      >
        <div
          :class="notification.status === 'error' ? 'i-carbon-warning' : 'i-carbon-checkmark'"
          w-4
          h-4
          shrink-0
        />
        <span
          font-medium
          min-w-0
        >{{ notification.message }}</span>
        <button
          type="button"
          shrink-0
          aria-label="Tutup notifikasi"
        >
          <div
            class="i-carbon-close"
            w-4
            h-4
          />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
