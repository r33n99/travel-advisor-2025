<template>
  <div class="modal-overlay" @click.self="closeModal">
    <div class="z-10 frog-jump-animation">
      <img
        src="@/assets/images/frog-wink.webp"
        alt="frog-wink"
        class="mb-[-30px] w-[158px] h-[158px]"
      />
    </div>

    <div class="max-w-[306px] w-full rounded-[28px] bg-white relative">
      <div
        @click="closeModal"
        class="absolute top-[-10px] right-[-5px] flex items-center text-24 leading-none cursor-pointer bg-secondary rounded-[99px] p-2"
      >
        <close-icon class="w-4 h-4" />
      </div>
      <div class="p-4 w-full">
        <div class="px-3 py-[6px] rounded-xl flex flex-col gap-y-5">
          <p class="text-main text-12 font-bold">{{ text }}</p>
          <trusty-button @click="router.push(route)">
            {{ buttonText }}
          </trusty-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
  import TrustyButton from '@/components/ui/TrustyButton.vue'
  import CloseIcon from '@/components/icons/CloseIcon.vue'
  import { useRouter } from 'vue-router'

  const router = useRouter()
  const emit = defineEmits(['close'])
  const props = defineProps({
    text: String,
    buttonText: String,
    route: String
  })
  const closeModal = () => {
    emit('close')
  }
</script>

<style scoped>
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    overflow: scroll;
  }

  @keyframes frogJumpIn {
    0% {
      transform: translateY(100px) scale(0.8);
      opacity: 0;
    }
    20% {
      transform: translateY(-30px) scale(1.1);
    }
    40% {
      transform: translateY(10px) scale(0.95);
    }
    60% {
      transform: translateY(-10px) scale(1.05);
    }
    80% {
      transform: translateY(5px) scale(0.98);
    }
    100% {
      transform: translateY(0) scale(1);
      opacity: 1;
    }
  }

  .frog-jump-animation {
    animation: frogJumpIn 1s cubic-bezier(0.25, 0.1, 0.25, 1.5) forwards;
    transform-origin: bottom center;
  }
</style>
