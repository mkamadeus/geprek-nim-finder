<script setup lang="ts">
const search = useSearch()
const { result } = storeToRefs(search)

const SPECIALS = ['13518035', '13516030', '18217006', '18219075', '13519101', '13520029']

const { $gsap } = useNuxtApp()
// const items = ref<HTMLElement[]>([])

// watch(items.value, () => {
//   const tl = $gsap.timeline({
//     onComplete: () => {
//       tl.clear()
//     },
//   })
//   tl.fromTo(items.value, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.05 })
//   tl.play()
//   // tl.clear()
// })

function onBeforeEnter(el: Element) {
  const htmlElement = el as HTMLElement
  htmlElement.style.opacity = '0'
  htmlElement.style.height = '0'
  htmlElement.style.transform = 'translateX(30px)'
}

function onEnter(el: Element, done: GSAPCallback) {
  const htmlElement = el as HTMLElement
  $gsap.to(htmlElement, {
    opacity: '1',
    height: '3.5em',
    x: 0,
    delay: Number.parseInt(htmlElement.dataset.index!) * 0.01,
    duration: 0.3,
    onComplete: done,
  })
}

function onLeave(el: Element, done: GSAPCallback) {
  const htmlElement = el as HTMLElement
  $gsap.to(htmlElement, {
    opacity: 0,
    height: 0,
    // delay: Number.parseInt(htmlElement.dataset.index!) * 0.01,
    onComplete: done,
  })
}
</script>

<template>
  <div v-if="result.length !== 0" flex="~ col" justify-center space-y-4>
    <TransitionGroup
      tag="ul"
      :css="false"
      @before-enter="onBeforeEnter"
      @enter="onEnter"
      @leave="onLeave"
    >
      <li v-for="(s, index) in result" :key="s.majorID || s.tpbID" :data-index="index" h-14>
        <HomeStudentItem :student="s" :is-special="SPECIALS.includes(s.majorID!)" />
      </li>
    </TransitionGroup>
    <div
      v-if="search.pagination.total !== search.pagination.showing"
      flex="~"
      mx-auto
      mt-2
      w-full
      justify-center
    >
      <button
        bg="teal-400 dark:gray-700/70"
        p="x-4 y-2"
        cursor="pointer"
        select-none
        rounded
        text-center
        text-sm
        text-white
        @click="search.fetchNextPage()"
      >
        Geprek lagi!
      </button>
    </div>
  </div>
</template>

<style>
.list-move, /* apply transition to moving elements */
.list-enter-active {
  transition: all 0.5s ease;
}

.list-enter-from {
  opacity: 0;
  transform: translateX(30px);
}

.list-leave-to {
  display: none;
}

/* ensure leaving items are taken out of layout flow so that moving
   animations can be calculated correctly. */
.list-leave-active {
  position: absolute;
}
</style>
