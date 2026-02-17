<template>
  <div
    :class="props.bg"
    class="rounded-[48px] flex flex-col mb-4 h-full w-full p-5 text-white border border-[#0068b2]"
  >
    <div
      class="relative h-[121px] w-full"
      style="background-color: #ffff; border-radius: 30px; padding: 10px"
    >
      <img
        v-if="isPartner"
        :src="props.logo || LogoImg"
        alt="Fun Sun"
        class="h-full object-contain rounded-[32px] w-full"
      />
      <img
        v-if="!isPartner"
        :src="props.logo || LogoImg"
        alt="Fun Sun"
        class="h-full object-contain rounded-[32px] w-full"
      />
    </div>
    <span
      :class="props.white ? 'text-main' : ''"
      class="py-4 text-[1.5rem] leading-[100%] tracking-[0]"
      >{{ props.name }}</span
    >
    <span
      v-if="isPartner && props.title"
      class="gradient-border-box text-[0.625rem] font-bold leading-[100%] tracking-[0] bg-white text-main rounded-full py-[0.375rem] px-3 mb-3 inline-block"
      >{{ props.title }}</span
    >
    <span
      v-if="props.description"
      :class="props.white ? 'text-grey' : ''"
      class="text-[1rem] leading-[100%] tracking-[0]"
    >
      {{ truncate(`${props.description}`, 100) }}
    </span>
    <a
      v-if="props.link && props.link !== '#'"
      :href="link"
      :class="props.white ? 'text-main' : ''"
      target="_blank"
      @click.stop
      class="py-4 text-[1rem] leading-[100%] tracking-[0] underline"
      >{{ isPartner ? 'Cайт партнера' : 'Cайт участника' }}</a
    >
    <trusty-button
      v-if="props.coordinates"
      @click.stop="showOnMap"
      :variant="props.white ? 'outlined' : 'primary'"
      class="!h-[3.938rem] !text-[1.25rem] !py-[1.188rem] !bg-white !text-main"
    >
      Показать на карте
    </trusty-button>
    <div v-if="errorMessage" class="text-[#cb0404] text-sm mt-1 text-center">
      {{ errorMessage }}
    </div>
  </div>
</template>

<script setup>
  import LogoImg from '@/assets/images/logo.webp'
  import TrustyButton from '@/components/ui/TrustyButton.vue'
  import { useMapNavigation } from '@/composables/index.js'

  const { openInnerMap, errorMessage } = useMapNavigation()

  const props = defineProps({
    bg: {
      type: String,
      default: 'bg-[#002B77]'
    },
    white: {
      type: Boolean,
      default: false
    },
    link: {
      type: String,
      default: '#'
    },
    isPartner: {
      type: Boolean,
      default: false
    },
    title: {
      type: String
    },
    name: {
      type: String
    },
    description: {
      type: String
    },
    logo: {
      type: String
    },
    coordinates: {
      type: String
    }
  })

  const showOnMap = () => {
    openInnerMap(props.coordinates, 'Координаты участника не найдены')
  }

  function truncate(text, maxLength = 100) {
    if (text.length <= maxLength) return text
    let trimmed = text.slice(0, maxLength)
    const lastSpace = trimmed.lastIndexOf(' ')

    if (lastSpace > 0) {
      trimmed = trimmed.slice(0, lastSpace)
    }

    return trimmed + '...'
  }
</script>

<style>
  .gradient-border-box {
    position: relative;
    background: white;
    border-radius: 32px;
    color: #002b77;
    padding: 0.375rem 0.75rem;
    z-index: 1;
    overflow: hidden;
    transition: color 0.5s ease-in-out;
    animation: text-color 1s ease-in-out forwards 4s;
    -webkit-animation: text-color 1s ease-in-out forwards 4s;
    width: 65%;
  }

  .gradient-border-box::before {
    content: '';
    position: absolute;
    top: -3px;
    left: -3px;
    right: -3px;
    bottom: -3px;
    background: linear-gradient(to right, #ff8c00, #ffffff, white, #ff8c00);
    background-size: 400% 400%;
    border-radius: 34px;
    z-index: -1;
    animation: gradient-position 6s linear forwards;
    -webkit-animation: gradient-position 6s linear forwards;
  }

  .gradient-border-box::after {
    content: '';
    position: absolute;
    top: 2px;
    left: 2px;
    right: 2px;
    bottom: 2px;
    background: white;
    border-radius: 30px;
    z-index: -1;
  }

  @keyframes gradient-position {
    0% {
      background-position: 0% 50%;
    }
    50% {
      background-position: 100% 50%;
    }
    100% {
      background-position: 0% 50%;
      background: #ff8c00;
    }
  }

  @-webkit-keyframes gradient-position {
    0% {
      background-position: 0% 50%;
    }
    50% {
      background-position: 100% 50%;
    }
    100% {
      background-position: 0% 50%;
      background: #ff8c00;
    }
  }

  @keyframes text-color {
    0% {
      color: #002b77;
    }
    100% {
      color: #ff8c00;
    }
  }

  @-webkit-keyframes text-color {
    0% {
      color: #002b77;
    }
    100% {
      color: #ff8c00;
    }
  }
</style>
