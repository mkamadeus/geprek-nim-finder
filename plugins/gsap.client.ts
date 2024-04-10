import { gsap } from 'gsap'

export default defineNuxtPlugin(() => {
  if (import.meta.client) {
    // gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, Draggable)
  }

  return {
    provide: {
      gsap,
    },
  }
})
