<template>
  <div class="flex flex-col gap-1 w-full">
    <label v-if="label" class="text-13 font-medium text-gray-700">
      {{ label }}
    </label>

    <div class="relative flex items-center w-full">
      <slot name="icon" />

      <input
        :type="type === 'tel' ? 'text' : type"
        :placeholder="placeholder"
        v-model="inputValue"
        :class="[
          'w-full rounded-[99px] border bg-white p-6 text-18 font-bold outline-none transition',
          hasError ? 'border-[#B91736] text-[#B91736]' : 'border-[#002B77] text-[#002B77]',
          $slots.icon ? 'pl-12' : ''
        ]"
        inputmode="text"
        autocomplete="off"
        @blur="handleBlur"
      />
    </div>
  </div>
</template>

<script setup>
  import { ref, watch, computed } from 'vue'

  const model = defineModel()

  const props = defineProps({
    label: String,
    placeholder: String,
    type: {
      type: String,
      default: 'text'
    }
  })

  const emit = defineEmits(['error'])

  const inputValue = ref(model.value ?? '')
  const internalError = ref('')

  const hasError = computed(() => !!internalError.value)
  let emailValidationTimer = null

  const handleBlur = (event) => {
    if (props.type === 'email') {
      clearTimeout(emailValidationTimer)
      emailValidation()
    }
  }
  const emailValidation = () => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    if (inputValue.value === '') {
      internalError.value = 'Поле обязательно'
    } else if (!emailRegex.test(inputValue.value)) {
      internalError.value = 'Неверный email'
    } else {
      internalError.value = ''
    }

    emit('error', internalError.value)
  }
  watch(model, (val) => {
    inputValue.value = val ?? ''
  })
  watch(inputValue, (val) => {
    if (props.type === 'email') {
      model.value = val

      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
      if (emailRegex.test(val)) {
        emailValidation()
      }
    } else if (props.type === 'tel') {
      const digits = val.replace(/\D/g, '')
      let result = '+7'

      if (digits.length > 1) result += ` ${digits.slice(1, 4)}`
      if (digits.length >= 4) result += ` ${digits.slice(4, 7)}`
      if (digits.length >= 7) result += `-${digits.slice(7, 9)}`
      if (digits.length >= 9) result += `-${digits.slice(9, 11)}`

      inputValue.value = result
      model.value = result

      internalError.value = digits.length === 11 ? '' : 'Неверный номер'
      emit('error', internalError.value)
    } else {
      model.value = val
      internalError.value = ''
      emit('error', internalError.value)
    }
  })
</script>

<style scoped></style>
