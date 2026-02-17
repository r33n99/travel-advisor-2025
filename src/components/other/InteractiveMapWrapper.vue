<template>
  <div v-if="!turnstileToken" class="flex flex-row justify-center">
    <turnstile-captcha v-model:token="turnstileToken" />
  </div>
  <template v-else>
    <div v-if="loading">
      <trusty-loader class="mt-15" />
    </div>

    <interactive-map
      v-if="!loading && combinedStands.length > 0"
      :standData="combinedStands"
      @openStandDetails="openStandDetails"
      :show-map-coordinates="showMapCoordinates ? [...showMapCoordinates] : null"
      @update:showMapCoordinates="mainStore.setMapCoordinates($event)"
      :show-marker="showMarker"
      :all-zones="allZones"
    />

    <div v-if="!loading && combinedStands.length === 0" class="no-stands">
      Нет доступных стендов для отображения
      {{ combinedStands.length }}
    </div>

    <stand-modal
      v-if="selectedStand"
      :stand="selectedStand"
      :parentArea="getParentArea(selectedStand)"
      :parentHierarchy="getParentHierarchy(selectedStand)"
      @close="closeStandDetails"
      @goToCatalog="goToCatalog"
    />
  </template>
</template>

<script setup>
  import StandModal from '@/components/other/StandModal.vue'
  import { ref, computed, onMounted, watch, defineAsyncComponent } from 'vue'
  import { useMainStore } from '@/stores/mainStore.js'
  import TrustyLoader from '@/components/ui/TrustyLoader.vue'
  import { storeToRefs } from 'pinia'
  import TurnstileCaptcha from '@/components/other/TurnstileCaptcha.vue'

  const InteractiveMap = defineAsyncComponent(() => import('@/components/other/InteractiveMap.vue'))

  const mainStore = useMainStore()
  const selectedStand = ref(null)
  const backendStands = ref([])
  const loading = ref(false)
  const turnstileToken = ref(null)

  const props = defineProps({
    areas: {
      type: Array
    }
  })

  const { showMapCoordinates, showMarker, selectedZoneId } = storeToRefs(mainStore)

  const findZoneDuplicates = (zoneId) => {
    if (!zoneId) return []

    const selectedZone = props.areas.find((zone) => zone.id === zoneId)
    if (!selectedZone) return []

    return props.areas.filter((zone) => zone.name === selectedZone.name && zone.id !== zoneId)
  }

  const calculateCenterForDuplicates = (zoneId) => {
    const duplicates = findZoneDuplicates(zoneId)
    if (duplicates.length === 0) return null

    const selectedZone = props.areas.find((zone) => zone.id === zoneId)
    if (!selectedZone) return null

    const allZones = [selectedZone, ...duplicates]

    const allCoords = allZones.flatMap((zone) => {
      if (zone.shape?.type === 'polygon' && zone.shape?.coordinates) {
        return zone.shape.coordinates
      }
      return []
    })

    if (allCoords.length === 0) return null

    const sum = allCoords.reduce(
      (acc, [lng, lat]) => {
        acc.lng += lng
        acc.lat += lat
        return acc
      },
      { lng: 0, lat: 0 }
    )

    return [sum.lng / allCoords.length, sum.lat / allCoords.length]
  }

  const mergedMapCoordinates = computed(() => {
    if (!selectedZoneId.value) return showMapCoordinates.value

    const centerForDuplicates = calculateCenterForDuplicates(selectedZoneId.value)
    return centerForDuplicates || showMapCoordinates.value
  })

  // Преобразованные данные с бэкенда
  const transformedBackendStands = computed(() => {
    return backendStands.value.map((stand) => ({
      id: stand.id.toString(),
      name: stand.name,
      description: stand.description,
      logoSvg: stand.participant?.logo
        ? `<img src="${stand.participant.logo}" width="100%" height="100%"/>`
        : '',
      shape: {
        type: 'polygon',
        coordinates: stand.coordinates,
        style: {
          fillColor: stand.color || '#8BC34A',
          strokeColor: stand.color || '#8BC34A',
          fillOpacity: 0.6,
          strokeWidth: 2
        }
      },
      zIndex: 3,
      isClickable: true,
      discountCatalogUrl: `/catalog/stand-${stand.id}`,
      highlightColor: stand.color || '#8BC34A',
      centerPoint: stand.center_point,
      participant: stand.participant
    }))
  })

  const allZones = computed(() => props.areas)

  // Комбинированные данные: статические зоны + данные с бэкенда
  const combinedStands = computed(() => {
    return [...props.areas, ...transformedBackendStands.value]
  })

  const getParentArea = (stand) => {
    if (stand.centerPoint) {
      return props.areas.find((area) => {
        if (area.shape.type === 'polygon') {
          const lons = area.shape.coordinates.map((c) => c[0])
          const lats = area.shape.coordinates.map((c) => c[1])
          const minLon = Math.min(...lons)
          const maxLon = Math.max(...lons)
          const minLat = Math.min(...lats)
          const maxLat = Math.max(...lats)

          return (
            stand.centerPoint[0] >= minLon &&
            stand.centerPoint[0] <= maxLon &&
            stand.centerPoint[1] >= minLat &&
            stand.centerPoint[1] <= maxLat
          )
        }
        return false
      })
    }
    return null
  }

  const getParentHierarchy = (stand) => {
    const parent = getParentArea(stand)
    return parent ? [parent] : []
  }

  const openStandDetails = (stand) => {
    selectedStand.value = stand
  }

  const closeStandDetails = () => {
    selectedStand.value = null
  }

  const goToCatalog = (catalogUrl) => {
    window.location.href = catalogUrl
  }

  const loadStands = async () => {
    if (!turnstileToken.value) return
    loading.value = true

    try {
      const res = await mainStore.fetchStands({}, turnstileToken.value)
      backendStands.value = res || []
    } catch (err) {
      console.error('Ошибка загрузки стендов:', err)
      backendStands.value = []
    } finally {
      loading.value = false
    }
  }

  watch(turnstileToken, (token) => {
    if (token) {
      loadStands()
    }
  })
</script>

<style>
  .mapboxgl-ctrl-logo {
    display: none !important;
  }

  .mapboxgl-ctrl-attrib-inner {
    display: none !important;
  }

  .mapboxgl-ctrl-group {
    margin-top: 60px !important;
  }
  .mapboxgl-ctrl-bottom-right {
    display: none !important;
  }
</style>
