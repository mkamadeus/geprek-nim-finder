<script setup lang="ts" generic="T extends string | number">
interface Props {
  placeholder?: string
  options: (string | number)[]
  values: T[]
}

// Attributes such as id and aria-* belong on the trigger, not on SelectRoot
defineOptions({ inheritAttrs: false })

const props = defineProps<Props>()
const model = defineModel<T>()

if (props.values.length !== props.options.length)
  throw new Error('Values and options must have the same length')
</script>

<template>
  <SelectRoot v-model="model">
    <SelectTrigger
      v-bind="$attrs"
      flex="~"
      outline="focus-visible:~ focus-visible:2 focus-visible:offset-2 focus-visible:teal-500"
      bg="gray-100 dark:gray-700"
      text="gray-700 dark:gray-300"
      w-full
      items-center
      justify-between
      rounded
      p-2
      space-x-2
    >
      <SelectValue
        :placeholder="placeholder"
        truncate
      />
      <div
        shrink-0
        class="i-carbon-chevron-down"
      />
    </SelectTrigger>

    <SelectPortal>
      <SelectContent
        position="popper"
        align="end"
        :side-offset="5"
        :collision-padding="10"
        w="[max(160px,var(--reka-select-trigger-width))]"
        max-h="[min(20rem,var(--reka-select-content-available-height))]"
        bg="gray-100 dark:gray-700"
        border="~ gray-200 dark:gray-600"
        relative
        z-100
        overflow-hidden
        rounded
        text-sm
        shadow
      >
        <!-- The scroll buttons overlay the list; the items' scroll margin keeps focus clear of them -->
        <SelectScrollUpButton
          pos="absolute top-0 inset-x-0"
          z-1
          bg="gray-300 dark:gray-600"
          h-25px
          flex
          cursor-default
          items-center
          justify-center
        >
          <div class="i-carbon-chevron-up" />
        </SelectScrollUpButton>

        <SelectViewport p-5px>
          <SelectGroup>
            <SelectItem
              v-for="(value, index) in values"
              :key="index"
              :value="value"
              text="black dark:white"
              relative
              min-h-8
              scroll-my-30px
              flex
              cursor-pointer
              select-none
              items-center
              rounded
              p="y-1 l-[25px] r-2"
              leading-snug
              pointer-events="data-[disabled]:none"
              bg="data-[highlighted]:gray-300 dark:data-[highlighted]:gray-600"
              outline="data-[highlighted]:none"
            >
              <SelectItemIndicator
                pos="absolute left-0"
                w-25px
                inline-flex
                items-center
                justify-center
                text="teal-600 dark:teal-300"
              >
                <div class="i-carbon-checkmark" />
              </SelectItemIndicator>
              <SelectItemText>
                {{ options[index] }}
              </SelectItemText>
            </SelectItem>
          </SelectGroup>
        </SelectViewport>

        <SelectScrollDownButton
          pos="absolute bottom-0 inset-x-0"
          z-1
          bg="gray-300 dark:gray-600"
          h-25px
          flex
          cursor-default
          items-center
          justify-center
        >
          <div class="i-carbon-chevron-down" />
        </SelectScrollDownButton>
      </SelectContent>
    </SelectPortal>
  </SelectRoot>
</template>
