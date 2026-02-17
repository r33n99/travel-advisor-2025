import { ref } from 'vue'
import { useMainStore } from '@/stores/mainStore.js'
import { useRouter } from 'vue-router'

export function useMapNavigation() {
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
  const errorMessage = ref('')
  const mainStore = useMainStore()
  const router = useRouter()
  /**
   * Открывает карту с заданными координатами
   * @param {Array} coordinates - Массив координат [lng, lat]
   * @param {string} errorText - Текст ошибки при отсутствии координат
   * @returns {boolean} - Результат операции (true - успешно, false - ошибка)
   */

  window.openMap = function openMap(coordinates, errorText = 'Координаты не найдены', preferredApp = null) {
    if (!coordinates?.length) {
      // Предположим, errorMessage — глобальная реактивная переменная
      if (typeof errorMessage !== 'undefined') {
        errorMessage.value = errorText;
        setTimeout(() => (errorMessage.value = ''), 3000);
      } else {
        alert(errorText);
      }
      return false;
    }

    const [lng, lat] = coordinates;
    const destination = `${lat},${lng}`;
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    // Десктоп — только Google Maps
    if (!isMobile) {
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${destination}`, '_blank');
      return true;
    }

    // --- Мобильные устройства ---
    switch (preferredApp) {
      case 'google':
        window.location.href = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
        break;

      case 'apple':
        window.location.href = `https://maps.apple.com/?daddr=${destination}&dirflg=d`;
        break;

      case 'yandex':
        // Яндекс.Карты — маршрут
        window.location.href = `yandexmaps://maps.yandex.ru/?rtext=~${lat},${lng}&rtt=auto`;
        // Fallback на веб-версию
        setTimeout(() => {
          if (!document.hidden) {
            window.location.href = `https://yandex.ru/maps/?rtext=~${lat},${lng}&rtt=auto`;
          }
        }, 500);
        break;

      case 'dgis':
        // 2ГИС с маршрутом (в URL через фирменную схему)
        window.location.href = `dgis://2gis.ru/routeSearch/rsType/car/to/${lng},${lat}`;
        // Fallback на веб
        setTimeout(() => {
          if (!document.hidden) {
            window.location.href = `https://2gis.ru/?to=${lng},${lat}`;
          }
        }, 500);
        break;

      default:
        // Если не указана карта — показать модалку выбора
        if (window?.$openMapSelector) {
          window.$openMapSelector(coordinates);
        } else {
          alert('Выбор карты недоступен');
        }
        return false;
    }

    return true;
  }

  const openInnerMap = (coordinates, errorText = 'Координаты не найдены') => {
    if (!coordinates?.length) {
      errorMessage.value = errorText

      setTimeout(() => {
        errorMessage.value = ''
      }, 3000)

      return false
    }
    errorMessage.value = ''
    mainStore.setMapCoordinates(coordinates)
    router.push('/map')
  }

  return {
    openMap,
    openInnerMap,
    isMobile,
    errorMessage
  }
}