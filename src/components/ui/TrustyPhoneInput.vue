<template>
  <div class="flex flex-col gap-1 w-full">
    <label v-if="label" class="text-13 font-medium text-main">
      {{ label }}
    </label>

    <div class="relative w-full">
      <input
        type="text"
        v-model="formattedPhone"
        :placeholder="placeholder"
        @input="handleInput"
        @focus="handleFocus"
        :class="[
          'w-full rounded-[99px] border bg-white p-6 text-18 font-bold outline-none transition',
          hasError ? 'border-[#B91736] text-[#B91736]' : 'border-[#002B77] text-[#002B77]',
        ]"
        inputmode="numeric"
        autocomplete="tel"
        ref="inputRef"
      />
    </div>
    <span v-if="errorMessage && hasError" class="text-[#B91736] text-xs mt-1">
      {{ errorMessage }}
    </span>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue';

const props = defineProps({
  label: String,
  placeholder: {
    type: String,
    default: '+7 999 999-99-99'
  },
  errorMessage: {
    type: String,
    default: 'Введите корректный номер телефона'
  },
  hasError: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['update:modelValue', 'input', 'focus']);
const model = defineModel();

const inputRef = ref(null);
const formattedPhone = ref(model.value || '');

// Форматирование телефона по нужной маске
const formatPhone = (value) => {
  if (!value) return '';
  
  const digitsOnly = value.replace(/\D/g, '');
  
  // Убираем первую цифру 7, если она есть (т.к. код страны всегда +7)
  const digits = digitsOnly.startsWith('7') ? digitsOnly.substring(1) : digitsOnly;
  
  let result = '+7';
  
  if (digits.length > 0) result += ` ${digits.slice(0, 3)}`;
  if (digits.length > 3) result += ` ${digits.slice(3, 6)}`;
  if (digits.length > 6) result += `-${digits.slice(6, 8)}`;
  if (digits.length > 8) result += `-${digits.slice(8, 10)}`;
  
  return result;
};

const handleInput = () => {
  const digitsOnly = formattedPhone.value.replace(/\D/g, '');
  
  // Ограничение на количество цифр
  if (digitsOnly.length > 11) {
    const trimmed = digitsOnly.slice(0, 11);
    formattedPhone.value = formatPhone(trimmed);
    return;
  }
  
  formattedPhone.value = formatPhone(formattedPhone.value);
  emit('input', formattedPhone.value);
  
  // Обновление модели - передаем только форматированный номер
  model.value = formattedPhone.value;
};

const handleFocus = (event) => {
  nextTick(() => {
    // Устанавливаем курсор в конец строки
    const input = event.target;
    input.setSelectionRange(formattedPhone.value.length, formattedPhone.value.length);
  });
  emit('focus', event);
};

// Следим за изменениями модели
watch(model, (newValue) => {
  if (newValue !== formattedPhone.value) {
    formattedPhone.value = formatPhone(newValue);
  }
});

// Проверка валидности номера (должно быть 10 цифр после кода страны)
const isValid = computed(() => {
  const digitsOnly = formattedPhone.value.replace(/\D/g, '');
  return digitsOnly.length === 11;
});
</script> 