<template>
  <div class="relative text-main select-none">
    <div
      :class="options.length > 4 ? '*:pr-6' : ''"
      class="dropdown absolute border border-[#0068B214] rounded-[2rem] w-full shadow-lg px-8 pb-6 z-10 bg-[#F6FBFF] top-[-1.125rem]"
    >
      <ul
        class="flex flex-col gap-y-2"
        :class="
          mainOptionHovered
            ? 'max-h-[250px] overflow-y-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-[#DDE0EB] [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-main'
            : ''
        "
      >
        <li
          v-for="option in options"
          :key="option.value"
          class="p-3 rounded-[1.094rem] hover:bg-[#0068B212] cursor-pointer"
          :style="option.value === model ? { backgroundColor: selectedBgColor } : {}"
        >
          <div @click.stop="handleOptionClick(option)" class="flex flex-col">
            <span
              v-if="option.title"
              class="text-main text-[1rem] leading-[140%] tracking-[0.002]"
              >{{ option.title }}</span
            >
            <span v-if="option.label" class="text-grey text-[11px] leading-[140%] tracking-[0.002]"
              >({{ option.label }})</span
            >
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
  import { ref } from 'vue'

  const props = defineProps({
    options: {
      type: Array,
      required: true
    },
    selectedBgColor: {
      type: String,
      default: '#0068B217'
    },
    mainOptionHovered: {
      type: Boolean,
      default: false
    }
  })

  const model = defineModel()

  const handleOptionClick = (option) => {
    if (!option.children && option.title === 'Сначала нужно выбрать дату') return

    if (!option.children) {
      selectOption(option)
    }
  }

  const selectOption = (option) => {
    model.value = option.value
  }
</script>
