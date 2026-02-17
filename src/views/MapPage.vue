<template>
  <div class="my-12">
    <h1 class="text-main font-bold text-24">Карта фестиваля</h1>
    <div class="flex flex-col mt-6">
      <p class="text-main mb-1">Зоны мероприятия</p>
      <trusty-select @update:model-value="onZoneSelect" :options="cleanAreas" />
    </div>
    <div class="mt-5">
      <interactive-map-wrapper v-if="mapLoaded" :areas="areas" />
      <trusty-loader v-else class="mt-15" />
    </div>
  </div>
</template>

<script setup>
  import TrustySelect from '@/components/ui/TrustySelect.vue'
  import TrustyLoader from '@/components/ui/TrustyLoader.vue'
  import { computed, defineAsyncComponent, onBeforeMount, ref } from 'vue'
  import { useMainStore } from '@/stores/mainStore.js'
  import { useRouter } from 'vue-router'

  const InteractiveMapWrapper = defineAsyncComponent(
    () => import('@/components/other/InteractiveMapWrapper.vue')
  )

  const mainStore = useMainStore()
  const areas = ref([])
  const router = useRouter()
  const mapLoaded = ref(false)

  const cleanAreas = computed(() => {
    return areas.value.filter(
      (zone, index, self) => index === self.findIndex((z) => z.name === zone.name)
    )
  })

  const onZoneSelect = (zoneId) => {
    const selectedZone = areas.value.find((z) => z.id === zoneId)
    if (!selectedZone) return

    const coords = selectedZone.shape.coordinates
    if (coords && coords.length) {
      const center = getPolygonCenter(coords)
      mainStore.setMapCoordinates(center, false)
      mainStore.setSelectedZoneId(zoneId)
      router.push('/map')
    }
  }

  const getPolygonCenter = (polygon) => {
    const lats = polygon.map((c) => c[1])
    const lngs = polygon.map((c) => c[0])
    return [
      (Math.min(...lngs) + Math.max(...lngs)) / 2,
      (Math.min(...lats) + Math.max(...lats)) / 2
    ]
  }

  const loadAreas = async () => {
    try {
      const res = await mainStore.fetchAreas()
      areas.value = res.map((zone) => ({
        id: `zone-${zone.id}`,
        name: zone.name,
        value: `zone-${zone.id}`,
        text: zone.name,
        logoSvg: null,
        description: '',
        shape: {
          type: 'polygon',
          coordinates: zone.coordinates,
          style: {
            fillColor: zone.color,
            strokeColor: zone.color,
            fillOpacity: 0.2,
            strokeWidth: 2
          }
        },
        zIndex: 1,
        isClickable: false
      }))

      setTimeout(() => {
        mapLoaded.value = true
      }, 100)
    } catch (err) {
      console.log('Ошибка загрузки зон', err)
      mapLoaded.value = true
    }
  }

  onBeforeMount(() => loadAreas())
</script>

<style scoped></style>
