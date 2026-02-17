<template>
  <div class="relative text-main select-none z-10">
    <div
      :class="options.length > 4 ? '*:pr-6' : ''"
      class="dropdown absolute z-[1] border border-[#0068B214] rounded-[2rem] w-full shadow-lg px-8 pb-6 z-10 bg-[#F6FBFF] top-[-1.125rem]"
    >
      <ul
        :class="
          mainOptionHovered
            ? 'max-h-[200px] overflow-y-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-[#DDE0EB] [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-main inside'
            : 'inside'
        "
      >
        <li
          @click="resetFilters"
          class="p-[0.875rem] rounded-[1.094rem] hover:bg-[#0068B212] cursor-pointer mt-3"
        >
          Сброс фильтров
        </li>
        <li
          v-for="option in options"
          :key="option.value"
          :class="
            mainOptionHovered
              ? 'p-2 rounded-[1.094rem] hover:bg-[#0068B212] cursor-pointer even:my-3'
              : 'py-2 mt-3'
          "
          class="cursor-pointer inside-li"
          :style="isSelected(option, option.value) ? { backgroundColor: selectedBgColor } : {}"
        >
          <div
            @click.stop="handleOptionClick(option, option.value)"
            class="flex justify-between items-center"
          >
            <span>{{ option.label }}</span>
            <arrow-select-icon
              v-if="option.children"
              class="duration-300 ml-auto stroke-2"
              :class="{ 'rotate-360': !isNestedOpen(option), 'rotate-180': isNestedOpen(option) }"
            />
          </div>

          <ul
            v-if="isNestedOpen(option)"
            class="bg-[#F6FBFF] leading-[100%] tracking-[0] overflow-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-[#DDE0EB] [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-main max-h-[200px]"
          >
            <li
              v-for="child in option.children"
              :key="child.value"
              class="parent pl-6 p-[0.875rem] rounded-[1.094rem] hover:bg-[#0068B212] cursor-pointer mt-3"
              :style="isSelected(child, option.value) ? { backgroundColor: selectedBgColor } : {}"
              @click.stop="handleChildOptionClick(child, option, option.value)"
            >
              <div :class="{ 'flex justify-between items-center': child.children }">
                {{ child.label }}
                <arrow-select-icon
                  v-if="child.children"
                  @click.stop="toggleNestedDropdown(child)"
                  class="duration-300 ml-auto stroke-2"
                  :class="{
                    'rotate-180 fill-[#002B777D]': isNestedOpen(child),
                    'rotate-0 fill-[#002B77]': isNestedOpen(child)
                  }"
                />
              </div>
              <hr v-if="isNestedOpen(child)" class="border-[#002B7717] mt-2" />
              <ul v-if="isNestedOpen(child)" class="child">
                <li
                  v-for="subChild in child.children"
                  :key="subChild.value"
                  class="p-3 mt-3 rounded-[10px] hover:bg-[#002B7712] cursor-pointer"
                  :style="
                    isSelected(
                      subChild,
                      option.value === 'country' && child.value === '1'
                        ? 'macro_territory'
                        : option.value
                    )
                      ? { backgroundColor: selectedBgColor }
                      : {}
                  "
                  @click.stop="selectNestedOption(subChild, child, option)"
                >
                  {{ subChild.label }}
                </li>
              </ul>
            </li>
          </ul>
          <hr v-if="option.children" class="border-[#002B7717] mt-6" />
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
  import { ref, watch } from 'vue'
  import ArrowSelectIcon from '@/components/icons/ArrowSelectIcon.vue'
  import TrustyButton from '@/components/ui/TrustyButton.vue'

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
    },
    multiSelect: {
      type: Array,
      default: () => []
    },
    modelValue: [Object, String, Number, null],
    singleLevel: { type: Boolean, default: false }
  })

  const emit = defineEmits(['option-selected', 'reset-filters', 'update:modelValue', 'close'])

  const model = ref(props.modelValue || {})
  watch(
    () => props.modelValue,
    (val) => {
      model.value = val
    }
  )
  const nestedOpenStates = ref({})

  const isSelected = (option, category) => {
    if (props.singleLevel) return model.value === option.value

    if (category === 'macro_territory') {
      return model.value.macro_territory === option.value
    }

    if (category === 'tourism_types' || category === 'activity_areas') {
      const selected = model.value[category]
      return Array.isArray(selected) ? selected.includes(option.value) : selected === option.value
    }

    const selected = model.value[category]
    return Array.isArray(selected) ? selected.includes(option.value) : selected === option.value
  }

  const handleOptionClick = (option, category) => {
    if (props.singleLevel) {
      model.value = option
      emit('update:modelValue', option.value)
      emit('option-selected', option)
      emit('close')
      return
    }

    if (!option.children) {
      if (props.multiSelect.includes(category)) {
        const selected = model.value[category] || []
        const index = selected.indexOf(option.value)
        model.value = {
          ...model.value,
          [category]:
            index > -1
              ? [...selected.slice(0, index), ...selected.slice(index + 1)]
              : [...selected, option.value]
        }
      } else {
        model.value = { ...model.value, [category]: option.value }
      }
      emit('option-selected', option, { value: category })
      emit('close')
    } else {
      toggleNestedDropdown(option)
    }
  }

  // Обработка клика по дочерней опции
  const handleChildOptionClick = (child, parentOption, category) => {
    if (!child.children) {
      // Особый случай для выбора страны
      if (parentOption.value === 'country') {
        model.value = {
          ...model.value,
          country: child.value,
          macro_territory: child.value === '1' ? model.value.macro_territory : undefined
        }
      }
      // Обычный выбор
      else if (props.multiSelect.includes(category)) {
        const selected = model.value[category] || []
        const index = selected.indexOf(child.value)
        if (index === -1) {
          model.value = {
            ...model.value,
            [category]: [...selected, child.value]
          }
        } else {
          model.value = {
            ...model.value,
            [category]: [...selected.slice(0, index), ...selected.slice(index + 1)]
          }
        }
      } else {
        model.value = {
          ...model.value,
          [category]: child.value
        }
      }
      emit('option-selected', child, parentOption)
      emit('close')
    } else {
      toggleNestedDropdown(child)
    }
  }

  // Обработка клика по вложенной опции (третьего уровня)
  const selectNestedOption = (child, parentOption, grandParentOption) => {
    let category

    // Обработка выбора макротерритории (только для России)
    if (grandParentOption?.value === 'country' && parentOption?.value === '1') {
      category = 'macro_territory'
      model.value = {
        ...model.value,
        country: '1', // Явно устанавливаем страну Россия
        macro_territory: child.value
      }
    }
    // Обработка выбора региона другой страны
    else if (grandParentOption?.value === 'country') {
      category = 'country'
      model.value = {
        ...model.value,
        country: parentOption.value,
        macro_territory: undefined // Очищаем макротерриторию
      }
    }
    // Остальные случаи
    else {
      category = grandParentOption?.value || parentOption?.value || child.category || 'unknown'
    }

    // Остальная логика обработки выбора
    if (props.multiSelect.includes(category)) {
      const selected = model.value[category] || []
      const index = selected.indexOf(child.value)
      if (index > -1) {
        model.value = {
          ...model.value,
          [category]: [...selected.slice(0, index), ...selected.slice(index + 1)]
        }
      } else {
        model.value = {
          ...model.value,
          [category]: [...selected, child.value]
        }
      }
    } else {
      model.value = {
        ...model.value,
        [category]: child.value
      }
    }

    // Эмитим события
    if (grandParentOption && parentOption) {
      emit('option-selected', child, parentOption, grandParentOption)
    } else if (parentOption) {
      emit('option-selected', child, parentOption)
    }
    emit('close')
  }

  // Сброс фильтров
  const resetFilters = () => {
    model.value = props.singleLevel ? null : {}
    nestedOpenStates.value = {}
    emit('reset-filters')
  }

  // Раскрытие/закрытие вложенных блоков
  const toggleNestedDropdown = (option) => {
    nestedOpenStates.value[option.value] = !nestedOpenStates.value[option.value]
  }

  const isNestedOpen = (option) => {
    return nestedOpenStates.value[option.value]
  }
</script>

<style scoped>
  .parent:hover .child {
    background-color: none;
  }
</style>
