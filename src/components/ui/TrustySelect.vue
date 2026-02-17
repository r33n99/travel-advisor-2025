<template>
  <div class="wrapper-select" :class="{ open: isOpen }">
    <div class="custom-select" @click="toggleDropdown">
      {{ selectedOption?.text || placeholder }}
      <arrow-select-icon class="arrow" />
    </div>

    <div v-if="isOpen" class="dropdown space-y-2">
      <div
        v-for="option in options"
        :key="option.value"
        class="option"
        :class="{ selected: option.value === selectedOption?.value }"
        @click="selectOption(option)"
      >
        {{ option.text }}
      </div>
    </div>
  </div>
</template>

<script setup>
  import { ref, onMounted, onBeforeUnmount } from 'vue'
  import ArrowSelectIcon from '@/components/icons/ArrowSelectIcon.vue'

  const props = defineProps({
    options: {
      type: Array,
      required: true,
      default: () => []
    },
    placeholder: {
      type: String,
      default: 'Выберите вариант'
    },
    modelValue: {
      type: [String, Number, Object],
      default: null
    }
  })

  const emit = defineEmits(['update:modelValue'])

  const isOpen = ref(false)
  const selectedOption = ref(null)

  onMounted(() => {
    if (props.modelValue) {
      selectedOption.value = props.options.find((opt) => opt.value === props.modelValue)
    }
  })

  const handleClickOutside = (event) => {
    if (!event.target.closest('.wrapper-select')) {
      isOpen.value = false
    }
  }

  onMounted(() => {
    document.addEventListener('click', handleClickOutside)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('click', handleClickOutside)
  })

  const toggleDropdown = () => {
    isOpen.value = !isOpen.value
  }

  const selectOption = (option) => {
    selectedOption.value = option
    emit('update:modelValue', option.value)
    isOpen.value = false
  }
</script>

<style scoped>
  .wrapper-select {
    position: relative;
  }
  .custom-select {
    padding: 17px 28px;
    border: 1px solid #0068b214;
    border-radius: 32px;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: #f6fbff;
    color: #002b77;
    font-size: 16px;
    font-weight: 500;
  }

  .selected:hover {
    border-color: #0068b2;
  }

  .arrow {
    font-size: 12px;
    transition: transform 0.3s;
  }

  .open .arrow {
    transform: rotate(180deg);
  }

  .dropdown {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    max-height: 300px;
    overflow-y: auto;
    border-radius: 32px;
    background-color: #f6fbff;
    border: 1px solid #0068b214;
    z-index: 99999;
    margin-top: 12px;
    padding: 24px;
    color: #002b77;
    font-size: 16px;
    font-weight: 500;
  }

  .selected {
    padding: 17px 28px;
    border-radius: 32px;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: white;
  }

  .option {
    padding: 14px 23px;
    background: transparent;
    border-radius: 17px;
    cursor: pointer;
  }

  .option.selected {
    background-color: #0068b212;
  }
</style>
