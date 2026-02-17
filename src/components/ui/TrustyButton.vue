<template>
  <button
    :class="[
      `btn btn-${props.variant}`,
      'flex justify-center items-center h-auto',
      props.loading ? 'relative btn-loading' : ''
    ]"
    :disabled="props.disabled || props.loading"
  >
    <div v-if="props.loading" class="absolute inset-0 flex items-center justify-center">
      <span
        class="animate-spin h-4 w-4 border-2 border-t-transparent border-main rounded-full"
      ></span>
    </div>
    <span :class="{ 'opacity-0': props.loading }">
      <slot></slot>
    </span>
  </button>
</template>

<script setup>
  const props = defineProps({
    variant: {
      type: String,
      default: 'primary',
      validator: (value) => ['primary', 'outlined', 'secondary', 'text'].includes(value)
    },
    disabled: {
      type: Boolean,
      default: false
    },
    loading: {
      type: Boolean,
      default: false
    }
  })
</script>

<style lang="scss" scoped>
  .btn {
    border-radius: 99px;
    padding: 6px 13px;
    font-size: 12px;
    cursor: pointer;
    border: none;
    font-weight: 500;
    position: relative;
    overflow: hidden;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

    &::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: 5px;
      height: 5px;
      background: rgba(255, 255, 255, 0.3);
      opacity: 0;
      border-radius: 100%;
      transform: scale(1, 1) translate(-50%, -50%);
      transform-origin: 50% 50%;
    }

    &:active::after {
      animation: ripple 0.6s ease-out;
    }

    &.btn-loading {
      min-width: 80px;
    }

    &.btn-primary {
      background-color: #0068b2;
      color: #ffffff;

      @media (hover: hover) {
        &:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 8px rgba(0, 104, 178, 0.2);
          background: #1584ce;
        }
      }

      &:active {
        background: #1584ce;
        transform: translateY(0);
        box-shadow: 0 2px 4px rgba(0, 104, 178, 0.1);
      }
    }

    &.btn-outlined {
      border: 1px solid #0068b2;
      background: transparent;
      color: #002b77;
      &:hover {
        background: rgba(0, 104, 178, 0.13);
        transform: translateY(-1px);
      }
      &:active {
        transform: translateY(0);
      }
    }

    &.btn-secondary {
      background-color: #0068b21a;
      color: #0068b2;
      &:hover {
        background-color: #0068b230;
        transform: translateY(-1px);
      }
      &:active {
        transform: translateY(0);
      }
    }

    &.btn-text {
      background: transparent;
      color: #002b77;
      padding: 0;
      &:hover {
        color: #0068b2;
      }
    }

    &:disabled {
      cursor: not-allowed;
      opacity: 0.6;
      box-shadow: none;
      transform: none;
    }
  }

  @keyframes ripple {
    0% {
      transform: scale(0, 0);
      opacity: 0.6;
    }
    100% {
      transform: scale(20, 20);
      opacity: 0;
    }
  }
</style>
