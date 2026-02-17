import { ref, onBeforeUnmount } from 'vue'

export function useAnimation(options = {}) {
  const {
    duration = 300,
    delay = 0,
    autoStart = false
  } = options

  const isAnimating = ref(false)
  const isVisible = ref(autoStart)
  let timer = null
  let transitionTimer = null

  const clearTimers = () => {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
    if (transitionTimer) {
      clearTimeout(transitionTimer)
      transitionTimer = null
    }
  }

  const enter = (opts = {}) => {
    clearTimers()

    const delayTime = opts.delay !== undefined ? opts.delay : delay
    
    return new Promise((resolve) => {
      isAnimating.value = true
      
      if (delayTime > 0) {
        timer = setTimeout(() => {
          window.requestAnimationFrame(() => {
            isVisible.value = true
            
            transitionTimer = setTimeout(() => {
              isAnimating.value = false
              resolve()
            }, duration)
          })
        }, delayTime)
      } else {
        // Без задержки используем requestAnimationFrame напрямую
        window.requestAnimationFrame(() => {
          isVisible.value = true
          
          transitionTimer = setTimeout(() => {
            isAnimating.value = false
            resolve()
          }, duration)
        })
      }
    })
  }

  const leave = (opts = {}) => {
    clearTimers()

    const delayTime = opts.delay !== undefined ? opts.delay : delay
    
    return new Promise((resolve) => {
      isAnimating.value = true
      
      if (delayTime > 0) {
        timer = setTimeout(() => {
          window.requestAnimationFrame(() => {
            isVisible.value = false
            
            transitionTimer = setTimeout(() => {
              isAnimating.value = false
              resolve()
            }, duration)
          })
        }, delayTime)
      } else {
        // Без задержки используем requestAnimationFrame напрямую
        window.requestAnimationFrame(() => {
          isVisible.value = false
          
          transitionTimer = setTimeout(() => {
            isAnimating.value = false
            resolve()
          }, duration)
        })
      }
    })
  }

  const toggle = () => {
    return isVisible.value ? leave() : enter()
  }

  // Оптимизированная функция для анимации нескольких элементов
  const staggerElements = async (elements, interval = 50, className = 'animate-fade-in') => {
    if (!elements || elements.length === 0) {
      return Promise.resolve()
    }
    
    // Меньший интервал для более быстрой анимации
    const safeInterval = Math.max(20, interval)
    
    for (let i = 0; i < elements.length; i++) {
      const el = elements[i]?.value || elements[i]
      if (el) {
        window.requestAnimationFrame(() => {
          el.classList.add(className)
        })
        await new Promise(resolve => setTimeout(resolve, safeInterval))
      }
    }
    
    return Promise.resolve()
  }

  // Автоматически очищаем таймеры перед удалением компонента
  onBeforeUnmount(() => {
    clearTimers()
  })

  if (autoStart) {
    enter()
  }

  return {
    isAnimating,
    isVisible,
    enter,
    leave,
    toggle,
    staggerElements,
    clearTimers
  }
} 