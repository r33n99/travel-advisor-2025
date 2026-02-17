<template>
  <div class="modal-overlay" @click.self="closeModal">
    <div class="z-10 frog-jump-animation">
      <img
        src="@/assets/images/frog-cool.webp"
        alt="frog-cool"
        class="mb-[-30px] w-[158px] h-[158px]"
        v-if="partnerLevel === 3"
      />
      <img
        src="@/assets/images/frog-heart.webp"
        alt="frog-heart"
        class="mb-[-10px] w-[158px] h-[158px]"
        v-if="partnerLevel === 1"
      />
      <img
        src="@/assets/images/frog-okey.webp"
        alt="frog-okey"
        class="mb-[-20px] w-[158px] h-[158px]"
        v-if="partnerLevel === 2"
      />
      <img
        src="@/assets/images/frog-wink.webp"
        alt="frog-wink"
        class="mb-[-30px] w-[158px] h-[158px]"
        v-if="partnerLevel === 0"
      />
    </div>

    <div class="max-w-[306px] rounded-[32px]" :class="`partner-${partnerLevel}`">
      <div class="p-[18px]">
        <div
          v-if="stand.participant.is_partner"
          class="px-3 py-[6px] rounded-xl inline-flex"
          :class="
            (partnerLevel === 1 && 'bg-white text-main') ||
            (partnerLevel === 2 && 'bg-[#39B6FE]') ||
            (partnerLevel === 3 && 'bg-main')
          "
        >
          <p class="text-10 font-bold">{{ stand.participant.title }}</p>
        </div>
        <div
          v-if="partnerLevel !== 0"
          class="bg-white rounded-[32px] flex justify-center items-center my-4 p-4"
        >
          <img :src="stand.participant.logo" alt="" />
        </div>
        <div class="flex flex-col gap-y-3">
          <p class="text-18 font-bold text-white">{{ stand.name }}</p>
          <p class="text-12 text-white">{{ stand.description }}</p>
        </div>
        <div
          :class="partnerLevel !== 0 ? 'bg-[#00000026] ' : 'bg-[#002B7726]'"
          class="rounded-[17px] p-3 mt-3"
        >
          <p class="text-12 text-white">
            Посетите нашу страницу, чтобы ознакомиться со всеми скидками и активностями от
            {{ stand.name }}
          </p>
          <div class="flex flex-row items-center gap-x-2 mt-[10px]">
            <trusty-button
              @click="router.push('/stand/' + stand.id)"
              :class="partnerLevel !== 0 ? '!bg-white !text-main' : '!bg-main !text-white'"
              class="!py-5 !px-8"
            >
              Подробнее о стенде
            </trusty-button>
            <div @click="openExternalMap">
              <div
                :class="partnerLevel !== 0 ? '!bg-white fill-main' : '!bg-main fill-white'"
                class="rounded-[99px] bg-white flex items-center justify-center p-3 cursor-pointer"
              >
                <way-icon />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
  import { computed, onBeforeMount, ref } from 'vue'
  import TrustyButton from '@/components/ui/TrustyButton.vue'
  import WayIcon from '@/components/icons/WayIcon.vue'
  import { useRouter } from 'vue-router'
  import { useMapNavigation } from '@/composables/index.js'

  const router = useRouter()
  const { openMap, errorMessage } = useMapNavigation()
  const props = defineProps({
    stand: {
      type: Object,
      required: true
    },
    parentArea: {
      type: Object,
      default: null
    },
    parentHierarchy: {
      type: Array,
      default: () => []
    }
  })

  const emit = defineEmits(['close', 'goToCatalog'])

  const partnerLevel = computed(() => {
    const levelMap = {
      level_0: 0,
      level_1: 1,
      level_2: 2,
      level_3: 3
    }
    return levelMap[props.stand?.participant?.highlight_level] ?? 0
  })
  const closeModal = () => {
    emit('close')
  }
  const openExternalMap = () => {
    openMap(props.stand.centerPoint, 'Координаты мероприятия не найдены')
  }

  const goToCatalog = (catalogUrl) => {
    emit('goToCatalog', catalogUrl)
    closeModal()
  }
</script>

<style>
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

  .partner-0 {
    background: #ffffff;
    color: #002b77;
  }

  .partner-0 p {
    color: #002b77;
  }

  .partner-1 {
    background: #ed6a17;
    color: #ffffff;
  }

  .partner-2 {
    background: #b1cb07;
    color: #ffffff;
  }

  .partner-3 {
    background: #1bb4bb;
    color: #ffffff;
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