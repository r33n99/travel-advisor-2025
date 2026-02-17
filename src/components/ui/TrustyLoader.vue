<template>
  <div class="loader-container" :class="{ 'absolute': absolute }">
    <div class="loader " :style="{ width: `${size}px`, height: `${size}px` }">
      <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" :class="color">
        <circle
          class="spinner"
          cx="12"
          cy="12"
          r="10"
          fill="none"
          stroke-width="2"
          stroke-linecap="round"
        />
      </svg>
    </div>
  </div>
</template>

<script setup>
defineProps({
  size: {
    type: Number,
    default: 24
  },
  color: {
    type: String,
    default: 'text-main'
  },
  absolute: {
    type: Boolean,
    default: false
  }
})
</script>

<style scoped>
.loader-container {
  display: flex;
  justify-content: center;
  align-items: center;
}

.loader-container.absolute {
  position: absolute;
  inset: 0;
  z-index: 10;
  background-color: rgba(255, 255, 255, 0.5);
}

.loader {
  animation: rotate 1.5s linear infinite;
}

.fade-in {
  animation-name: fadeIn;
  animation-duration: 0.3s;
  animation-fill-mode: both;
  animation-timing-function: ease-in-out;
}

.spinner {
  stroke-dasharray: 60;
  stroke-dashoffset: 45;
  animation: dash 1.5s ease-in-out infinite;
  stroke: currentColor;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes rotate {
  100% {
    transform: rotate(360deg);
  }
}

@keyframes dash {
  0% {
    stroke-dasharray: 1, 150;
    stroke-dashoffset: 0;
  }
  50% {
    stroke-dasharray: 90, 150;
    stroke-dashoffset: -35;
  }
  100% {
    stroke-dasharray: 90, 150;
    stroke-dashoffset: -124;
  }
}
</style> 