<template>
  <div class="modal-overlay" @click.self="closeModal">
    <div class="z-10 frog-jump-animation">
      <img
        src="@/assets/images/map-frog.webp"
        alt="frog-wink"
        class="mb-[-20px] w-[158px] h-[158px]"
      />
    </div>

    <div class="max-w-[310px] w-full rounded-[28px] bg-white relative">
      <div
        @click="closeModal"
        class="absolute top-[-10px] right-[-5px] flex items-center text-24 leading-none cursor-pointer bg-secondary rounded-[99px] p-2"
      >
        <close-icon class="w-4 h-4" />
      </div>
      <div class="p-4 w-full">
        <div class="text-main text-16 font-bold mb-4 text-center">
          Построить маршрут в:
        </div>
        <div class="flex flex-row gap-x-3 items-center">
          <trusty-button v-if="showMap('google')" @click="handleSelect('google')" variant="secondary" class="w-[200px]">
            <img
              src="@/assets/images/google-maps.webp"
              alt="Google Maps"
              class="cursor-pointer h-[35px]"
            />
          </trusty-button>
          <trusty-button v-if="showMap('yandex')" @click="handleSelect('yandex')" variant="secondary" class="w-[200px]">
            <img
              src="@/assets/images/yandex-maps.webp"
              alt="Яндекс.Карты"
              class="cursor-pointer h-[35px]"
            />
          </trusty-button>
          <trusty-button v-if="showMap('dgis')" @click="handleSelect('dgis')" variant="secondary" class="w-[200px]">
            <img
              src="@/assets/images/2gis-maps.webp"
              alt="2ГИС"
              class="cursor-pointer h-[35px]"
            />
          </trusty-button>
          <trusty-button  v-if="showMap('apple')" @click="handleSelect('apple')" variant="secondary" class="w-[200px]">
            <img
              src="@/assets/images/apple-maps.webp"
              alt="Apple Maps"
              class="cursor-pointer h-[35px]"
            />
          </trusty-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
  import CloseIcon from '@/components/icons/CloseIcon.vue'
  import TrustyButton from '@/components/ui/TrustyButton.vue'

  const emit = defineEmits(['close'])
  const props = defineProps({
    coordinates: {
      type: Array,
      required: true
    }
  })

  // Проверка на iOS
  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent)

  const showMap = (key) => {
    if (key === 'apple') return isIOS
    return true
  }

  const closeModal = () => {
    emit('close')
  }

  const handleSelect = (mapKey) => {
    if (props.coordinates?.length) {
      window.openMap?.(props.coordinates, null, mapKey)
      emit('close')
    }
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