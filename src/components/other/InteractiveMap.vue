<template>
  <div class="map-container relative">
    <div id="map" ref="mapContainer"></div>
    <div class="style-controls">
      <button
        v-for="style in mapStyles"
        :key="style.value"
        @click="changeMapStyle(style.value)"
        :class="{ 'active-style': currentStyle === style.value }"
        class="style-button"
      >
        {{ style.name }}
      </button>
    </div>
    <div class="map-controls">
      <button @click="toggleBuildings" class="control-button" v-if="showBuildingsToggle">
        {{ show3DBuildings ? 'Скрыть 3D-здания' : 'Показать 3D-здания' }}
      </button>
    </div>
    <img
      src="@/assets/images/map-frog.webp"
      alt="map frog"
      class="z-[999] absolute bottom-0 right-0 w-[138px] h-[138px]"
    />
  </div>
</template>

<script setup>
  import { ref, onMounted, watch, nextTick } from 'vue'
  import mapboxgl from 'mapbox-gl'
  import 'mapbox-gl/dist/mapbox-gl.css'
  import { debounce } from 'vue-debounce'

  const props = defineProps({
    showMapCoordinates: {
      type: Array,
      default: null
    },
    standData: {
      type: Array,
      required: true
    },
    mapMarkers: {
      type: Array,
      default: () => []
    },
    showMarker: {
      type: Boolean,
      default: true
    }
  })
  const emit = defineEmits(['openStandDetails'])
  const mapContainer = ref(null)
  const map = ref(null)
  const markers = ref([])
  const highlightedAreaId = ref(null)
  const mapAreas = ref([])
  const show3DBuildings = ref(false)
  const showBuildingsToggle = ref(false)
  const geometryCache = new Map()
  const mapSettings = ref({
    zoom: 14,
    pitch: 45,
    bearing: 0
  })
  const mapStyles = [
    {
      name: 'Улицы',
      value: 'mapbox://styles/mapbox/streets-v11'
    },
    {
      name: 'Светлая',
      value: 'mapbox://styles/mapbox/light-v10'
    },
    {
      name: 'Тёмная',
      value: 'mapbox://styles/mapbox/dark-v10'
    }
  ]
  const currentStyle = ref(mapStyles[0].value)

  const changeMapStyle = (styleUrl) => {
    if (map.value && styleUrl !== currentStyle.value) {
      currentStyle.value = styleUrl
      map.value.setStyle(styleUrl)

      // После смены стиля нужно заново добавить 3D здания и другие слои
      map.value.once('styledata', () => {
        // Добавляем задержку для гарантированной загрузки стиля на мобильных устройствах
        setTimeout(() => {
          if (show3DBuildings.value) {
            add3DBuildings()
          }
          addAreasToMap()
          addCustomMarkersToMap()
        }, 300)
      })
    }
  }
  watch(currentStyle, (newStyle) => {
    // Можно сохранять выбранный стиль в localStorage
    localStorage.setItem('preferredMapStyle', newStyle)
  })

  // Инициализация карты при монтировании компонента
  onMounted(() => {
    const savedStyle = localStorage.getItem('preferredMapStyle')
    if (savedStyle && mapStyles.some((style) => style.value === savedStyle)) {
      currentStyle.value = savedStyle
    }
    mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN

    map.value = new mapboxgl.Map({
      container: mapContainer.value,
      style: currentStyle.value,
      center: [37.63, 55.83], // Центр ВДНХ
      zoom: mapSettings.value.zoom,
      pitch: mapSettings.value.pitch, // наклон карты для 3D-эффекта
      bearing: mapSettings.value.bearing, // поворот карты
      maxBounds: [
        [37.61, 55.82],
        [37.65, 55.845]
      ]
    })

    // Добавление элементов управления к карте
    map.value.addControl(new mapboxgl.NavigationControl())

    // Ожидаем загрузку карты, прежде чем добавлять элементы
    map.value.on('load', () => {
      // Добавляем 3D-здания
      add3DBuildings()

      if (pendingMarkerCoords.value && props.showMarker) {
        const [lng, lat] = pendingMarkerCoords.value

        if (coordinateMarker.value) coordinateMarker.value.remove()

        coordinateMarker.value = new mapboxgl.Marker({ color: '#ff0000' })
          .setLngLat([lng, lat])
          .addTo(map.value)

        map.value.flyTo({
          center: [lng, lat],
          zoom: 16,
          duration: 2000
        })

        pendingMarkerCoords.value = null // очистим
      }

      // Устанавливаем начальную видимость 3D-зданий
      toggleBuildingsVisibility()

      // Добавляем области и маркеры
      addAreasToMap()
      addCustomMarkersToMap()
      setTimeout(() => {
        if (!hasMarker.value) {
          map.value.flyTo({
            center: [37.635, 55.828],
            zoom: 16,
            duration: 2000,
            essential: true
          })
        }
      }, 2000)
    })
  })

  // Следим за изменениями данных о стендах
  watch(
    () => props.standData,
    async (newData, oldData) => {
      if (JSON.stringify(newData) === JSON.stringify(oldData)) return
      if (map.value && map.value.loaded()) {
        clearMapElements()
        await nextTick()
        addAreasToMap()
      }
    },
    { deep: true }
  )

  // Следим за изменениями маркеров
  watch(
    () => props.mapMarkers,
    () => {
      if (map.value && map.value.loaded()) {
        clearMarkers()
        addCustomMarkersToMap()
      }
    }
  )

  // Добавление 3D-слоя зданий
  const add3DBuildings = () => {
    try {
      map.value.addLayer({
        id: '3d-buildings',
        source: 'composite',
        'source-layer': 'building',
        filter: ['==', 'extrude', 'true'],
        type: 'fill-extrusion',
        minzoom: 15,
        paint: {
          'fill-extrusion-color': '#aaa',
          'fill-extrusion-height': [
            'interpolate',
            ['linear'],
            ['zoom'],
            15,
            0,
            15.05,
            ['get', 'height']
          ],
          'fill-extrusion-base': [
            'interpolate',
            ['linear'],
            ['zoom'],
            15,
            0,
            15.05,
            ['get', 'min_height']
          ],
          'fill-extrusion-opacity': 0.4
        }
      })
      showBuildingsToggle.value = true
    } catch (error) {
      console.error('Ошибка при добавлении 3D-зданий:', error)
      showBuildingsToggle.value = false
    }
  }

  // Переключение видимости 3D-зданий
  const toggleBuildings = () => {
    show3DBuildings.value = !show3DBuildings.value
    toggleBuildingsVisibility()
  }

  // Установка видимости 3D-зданий
  const toggleBuildingsVisibility = () => {
    if (map.value && map.value.getLayer('3d-buildings')) {
      map.value.setLayoutProperty(
        '3d-buildings',
        'visibility',
        show3DBuildings.value ? 'visible' : 'none'
      )
    }
  }

  const addAreasToMap = () => {
    if (!map.value || !map.value.isStyleLoaded()) {
      setTimeout(addAreasToMap, 100)
      return
    }

    // Подготовка данных
    const features = []
    const labelFeatures = []
    const logoFeatures = []

    // Создаем фичи для всех элементов
    for (const stand of props.standData) {
      if (!stand.shape) continue

      const isPartner = stand.participant?.is_partner === true
      const feature = {
        type: 'Feature',
        geometry: generateGeometry(stand.shape),
        properties: {
          id: stand.id,
          name: stand.name,
          fillColor: stand.shape.style.fillColor || '#000000',
          fillOpacity: stand.shape.style.fillOpacity || 0.4,
          strokeColor: stand.shape.style.strokeColor || '#000000',
          strokeWidth: stand.shape.style.strokeWidth || 2,
          isClickable: stand.isClickable !== false,
          zIndex: stand.zIndex || 1,
          highlightColor: stand.highlightColor,
          needsLabel: !stand.isClickable && shouldAddLabel(stand)
        }
      }
      features.push(feature)

      // Фичи для текстовых меток
      if (feature.properties.needsLabel) {
        const center = getShapeCenter(stand.shape)
        labelFeatures.push({
          type: 'Feature',
          geometry: {
            type: 'Point',
            coordinates: center
          },
          properties: {
            id: stand.id,
            name: stand.name,
            textSize: getTextSizeByArea(stand),
            strokeColor: stand.shape.style.strokeColor || '#000000'
          }
        })
      }

      // Фичи для логотипов партнеров
      if (isPartner && stand.participant?.logo) {
        const center = getShapeCenter(stand.shape)
        logoFeatures.push({
          type: 'Feature',
          geometry: {
            type: 'Point',
            coordinates: center
          },
          properties: {
            id: stand.id,
            logo: stand.participant.logo
          }
        })
      }
    }

    // Обработка основного источника
    const sourceId = 'stands-source'
    if (map.value.getSource(sourceId)) {
      map.value.getSource(sourceId).setData({
        type: 'FeatureCollection',
        features: features
      })
    } else {
      map.value.addSource(sourceId, {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: features
        }
      })

      // Основные слои
      map.value.addLayer({
        id: 'stands-fill',
        type: 'fill',
        source: sourceId,
        paint: {
          'fill-color': ['get', 'fillColor'],
          'fill-opacity': ['get', 'fillOpacity'],
          'fill-opacity-transition': { duration: 300 }
        }
      })

      map.value.addLayer({
        id: 'stands-outline',
        type: 'line',
        source: sourceId,
        paint: {
          'line-color': ['get', 'strokeColor'],
          'line-width': ['get', 'strokeWidth'],
          'line-width-transition': { duration: 300 }
        }
      })

      // Обработчики событий с исправлением проблемы flyTo
      const onClick = (e) => {
        if (isManualSelection.value) return

        const features = map.value.queryRenderedFeatures(e.point, {
          layers: ['stands-fill'],
          filter: ['==', ['get', 'isClickable'], true]
        })

        if (features.length > 0) {
          const feature = features[0]
          highlightArea(feature.properties.id)
          emit(
            'openStandDetails',
            props.standData.find((s) => s.id === feature.properties.id)
          )
        }
      }

      map.value.on('click', 'stands-fill', onClick)
      map.value.on('mouseenter', 'stands-fill', () => {
        map.value.getCanvas().style.cursor = 'pointer'
      })
      map.value.on('mouseleave', 'stands-fill', () => {
        map.value.getCanvas().style.cursor = ''
      })
    }

    // Слой для текстовых меток
    const labelsSourceId = 'stands-labels-source'
    if (map.value.getSource(labelsSourceId)) {
      map.value.getSource(labelsSourceId).setData({
        type: 'FeatureCollection',
        features: labelFeatures
      })
    } else if (labelFeatures.length > 0) {
      map.value.addSource(labelsSourceId, {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: labelFeatures
        }
      })

      map.value.addLayer({
        id: 'stands-labels',
        type: 'symbol',
        source: labelsSourceId,
        layout: {
          'text-field': ['get', 'name'],
          'text-size': ['get', 'textSize'],
          'text-anchor': 'center',
          'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
          'text-allow-overlap': true
        },
        paint: {
          'text-color': ['get', 'strokeColor'],
          'text-halo-color': '#FFFFFF',
          'text-halo-width': 2
        }
      })
    }

    // Слой для логотипов партнеров
    if (logoFeatures.length > 0) {
      const logosSourceId = 'stands-logos-source'

      // Удаляем существующий слой и источник, если есть
      if (map.value.getLayer('stands-logos')) {
        map.value.removeLayer('stands-logos')
      }
      if (map.value.getSource(logosSourceId)) {
        map.value.removeSource(logosSourceId)
      }

      // Очищаем старые HTML-маркеры, если они добавлялись ранее
      const existingMarkers = document.querySelectorAll('.logo-marker')
      existingMarkers.forEach((el) => el.remove())

      // Создаем HTML-маркеры для каждого логотипа
      logoFeatures.forEach((feature) => {
        const el = document.createElement('div')
        el.className = 'logo-marker'

        // Добавляем стилизованный контейнер логотипа
        el.innerHTML = `
      <div class="logo-container">
        <img src="${feature.properties.logo}" alt="Logo" class="logo-image" />
      </div>
    `

        new mapboxgl.Marker(el, {
          anchor: 'center'
        })
          .setLngLat(feature.geometry.coordinates)
          .addTo(map.value)
      })
    }

    updateZIndices()
  }

  const getShapeCenter = (shape) => {
    if (shape.type === 'circle' || shape.type === 'semicircle') {
      return shape.coordinates
    }

    if (shape.type === 'rectangle') {
      return [
        (shape.coordinates[0][0] + shape.coordinates[1][0]) / 2,
        (shape.coordinates[0][1] + shape.coordinates[1][1]) / 2
      ]
    }

    if (shape.type === 'polygon') {
      let sumLng = 0
      let sumLat = 0
      const points = shape.coordinates

      for (const [lng, lat] of points) {
        sumLng += lng
        sumLat += lat
      }

      return [sumLng / points.length, sumLat / points.length]
    }

    return shape.coordinates || [0, 0]
  }

  // Вспомогательная функция для обновления порядка отрисовки
  const updateZIndices = () => {
    if (!map.value.getSource('stands-source')) return

    map.value.setPaintProperty('stands-fill', 'fill-opacity', [
      'case',
      ['==', ['feature-state', 'highlighted'], true],
      0.7,
      ['get', 'fillOpacity']
    ])

    map.value.setPaintProperty('stands-outline', 'line-width', [
      'case',
      ['==', ['feature-state', 'highlighted'], true],
      4,
      ['get', 'strokeWidth']
    ])
  }

  const addAreasImmediately = () => {
    const sortedStands = [...props.standData].sort((a, b) => (a.zIndex || 1) - (b.zIndex || 1))
    const features = []
    const batchSize = 10
    let index = 0

    const sourceId = 'stands-source'
    const layerIdFill = 'stands-fill'
    const layerIdOutline = 'stands-outline'

    const addBatch = () => {
      if (!map.value || !map.value.isStyleLoaded()) {
        setTimeout(addBatch, 100)
        return
      }

      const batch = sortedStands.slice(index, index + batchSize)
      for (const stand of batch) {
        if (!stand.shape) continue

        features.push({
          type: 'Feature',
          geometry: generateGeometry(stand.shape),
          properties: {
            id: stand.id,
            name: stand.name,
            fillColor: stand.shape.style.fillColor || '#000000',
            fillOpacity: stand.shape.style.fillOpacity || 0.4,
            strokeColor: stand.shape.style.strokeColor || '#000000',
            strokeWidth: stand.shape.style.strokeWidth || 2,
            isClickable: stand.isClickable !== false,
            zIndex: stand.zIndex || 1,
            highlightColor: stand.highlightColor
          }
        })
      }

      index += batchSize

      if (index < sortedStands.length) {
        setTimeout(() => requestAnimationFrame(addBatch), 30)
      } else {
        const featureCollection = {
          type: 'FeatureCollection',
          features
        }

        // === Добавление или обновление источника
        if (map.value.getSource(sourceId)) {
          map.value.getSource(sourceId).setData(featureCollection)
        } else {
          map.value.addSource(sourceId, {
            type: 'geojson',
            data: featureCollection
          })
        }

        // === Добавляем слои, если ещё не добавлены
        if (!map.value.getLayer(layerIdFill)) {
          map.value.addLayer({
            id: layerIdFill,
            type: 'fill',
            source: sourceId,
            paint: {
              'fill-color': ['get', 'fillColor'],
              'fill-opacity': ['get', 'fillOpacity']
            }
          })
        }

        if (!map.value.getLayer(layerIdOutline)) {
          map.value.addLayer({
            id: layerIdOutline,
            type: 'line',
            source: sourceId,
            paint: {
              'line-color': ['get', 'strokeColor'],
              'line-width': ['get', 'strokeWidth']
            }
          })
        }

        // === Навешиваем обработчики
        attachMapEvents()

        // === Обновляем z-index/стили
        updateZIndices()
      }
    }

    addBatch()
  }

  // === Отдельная функция для безопасного навешивания событий
  const attachMapEvents = () => {
    const layerId = 'stands-fill'

    if (!map.value.getLayer(layerId)) return

    // Чистим старые обработчики, чтобы не навешивались повторно
    map.value.off('mouseenter', layerId)
    map.value.off('mouseleave', layerId)
    map.value.off('click', layerId)

    map.value.on('mouseenter', layerId, () => {
      map.value.getCanvas().style.cursor = 'pointer'
    })

    map.value.on('mouseleave', layerId, () => {
      map.value.getCanvas().style.cursor = ''
    })

    const debouncedClick = debounce((e) => {
      const features = map.value.queryRenderedFeatures(e.point, {
        layers: [layerId],
        filter: ['==', ['get', 'isClickable'], true]
      })

      if (features.length > 0) {
        const feature = features[0]
        highlightArea(feature.properties.id)
        emit(
          'openStandDetails',
          props.standData.find((s) => s.id === feature.properties.id)
        )
      }
    }, 100)

    map.value.on('click', layerId, debouncedClick)
  }

  const processStand = (stand) => {
    // Если у стенда есть геометрия (полигон, круг, прямоугольник и т.д.)
    if (stand.shape) {
      const id = `area-${stand.id}`
      const sourceId = `source-${stand.id}`

      // Удаляем предыдущие слои и источники, если они существуют
      try {
        if (map.value.getLayer(id)) map.value.removeLayer(id)
        if (map.value.getLayer(`${id}-outline`)) map.value.removeLayer(`${id}-outline`)
        if (map.value.getLayer(`${id}-text`)) map.value.removeLayer(`${id}-text`)
        if (map.value.getSource(sourceId)) map.value.removeSource(sourceId)
      } catch (e) {
        console.warn('Ошибка при очистке предыдущих слоев:', e)
      }

      try {
        // Генерируем GeoJSON геометрию для фигуры
        const geometry = generateGeometry(stand.shape)

        // Добавляем источник данных на карту
        map.value.addSource(sourceId, {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {
              name: stand.name,
              standId: stand.id,
              description: stand.description,
              highlightColor: stand.highlightColor || stand.shape.style.fillColor,
              isClickable: stand.isClickable !== false,
              zIndex: stand.zIndex || 1
            },
            geometry: geometry
          }
        })

        // Добавляем слой заливки
        map.value.addLayer({
          id: id,
          type: 'fill',
          source: sourceId,
          paint: {
            'fill-color': stand.shape.style.fillColor || '#000000',
            'fill-opacity': stand.shape.style.fillOpacity || 0.4
          }
        })

        // Добавляем контур области
        map.value.addLayer({
          id: `${id}-outline`,
          type: 'line',
          source: sourceId,
          paint: {
            'line-color': stand.shape.style.strokeColor || '#000000',
            'line-width': stand.shape.style.strokeWidth || 2
          }
        })

        // 6. Для крупных некликабельных зон добавляем текстовые метки
        if (!stand.isClickable && shouldAddLabel(stand)) {
          map.value.addLayer({
            id: `${id}-text`,
            type: 'symbol',
            source: sourceId,
            layout: {
              'text-field': stand.name,
              'text-size': getTextSizeByArea(stand),
              'text-anchor': 'center',
              'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
              'text-allow-overlap': true
            },
            paint: {
              'text-color': stand.shape.style.strokeColor || '#000000',
              'text-halo-color': '#FFFFFF',
              'text-halo-width': 2
            }
          })
        }

        // 7. Сохраняем информацию о слое для последующего управления
        mapAreas.value.push({
          id,
          outlineId: `${id}-outline`,
          textId: !stand.isClickable ? `${id}-text` : undefined,
          sourceId,
          standId: stand.id,
          isClickable: stand.isClickable !== false,
          zIndex: stand.zIndex || 1
        })

        // 8. Добавляем обработчики событий для кликабельных элементов
        if (stand.isClickable !== false) {
          // Обработчик клика
          map.value.on('click', id, (e) => {
            const features = map.value.queryRenderedFeatures(e.point, { layers: [id] })
            if (features.length > 0) {
              highlightArea(stand.id)
              emit('openStandDetails', stand)
            }
          })

          // Обработчики hover-эффектов
          map.value.on('mouseenter', id, () => {
            map.value.getCanvas().style.cursor = 'pointer'
          })

          map.value.on('mouseleave', id, () => {
            map.value.getCanvas().style.cursor = ''
          })
        }
      } catch (error) {
        console.error('Ошибка при добавлении зоны:', stand.id, error)
      }
    }
    // Если у стенда есть координаты (точечный маркер)
    else if (stand.location) {
      addPointMarker(stand)
    }
  }

  // Проверка нужно ли добавлять текстовую метку
  const shouldAddLabel = (stand) => {
    if (!stand.shape) return false

    if (stand.shape.type === 'circle' || stand.shape.type === 'semicircle') {
      return stand.shape.radius > 50
    }

    return true
  }

  // Добавление точечного маркера
  const addPointMarker = (stand) => {
    const el = document.createElement('div')
    el.className = 'map-marker'
    el.style.backgroundColor = stand.highlightColor || '#FF0000'
    el.textContent = typeof stand.id === 'number' ? stand.id : ''

    const popup = new mapboxgl.Popup({
      offset: 25,
      closeButton: false,
      closeOnClick: false
    }).setHTML(`<strong>${stand.name}</strong>`)

    const marker = new mapboxgl.Marker(el)
      .setLngLat([stand.location.lng, stand.location.lat])
      .setPopup(popup)
      .addTo(map.value)

    el.addEventListener('mouseenter', () => popup.addTo(map.value))
    el.addEventListener('mouseleave', () => popup.remove())
    el.addEventListener('click', () => {
      highlightStand(stand.id)
      emit('openStandDetails', stand)
    })

    markers.value.push({ marker, stand })
  }

  // Генерация геометрии для GeoJSON на основе типа фигуры

  const generateGeometry = (shape) => {
    if (!shape) return { type: 'Point', coordinates: [0, 0] }

    // Создаем ключ для кэша на основе параметров фигуры
    const cacheKey = JSON.stringify({
      type: shape.type,
      coordinates: shape.coordinates,
      radius: shape.radius,
      orientation: shape.orientation
    })

    // Проверяем кэш перед вычислениями
    if (geometryCache.has(cacheKey)) {
      return geometryCache.get(cacheKey)
    }

    let geometry

    switch (shape.type) {
      case 'rectangle': {
        const [sw, ne] = shape.coordinates
        geometry = {
          type: 'Polygon',
          coordinates: [
            [
              [sw[0], sw[1]],
              [ne[0], sw[1]],
              [ne[0], ne[1]],
              [sw[0], ne[1]],
              [sw[0], sw[1]] // Замыкаем полигон
            ]
          ]
        }
        break
      }

      case 'polygon': {
        // Упрощаем полигон если точек слишком много
        const coordinates =
          shape.coordinates.length > 100
            ? simplifyPolygon(shape.coordinates)
            : [...shape.coordinates, shape.coordinates[0]] // Замыкаем полигон

        geometry = {
          type: 'Polygon',
          coordinates: [coordinates]
        }
        break
      }

      case 'circle': {
        const { coordinates, radius } = shape
        const [lng, lat] = coordinates

        // Оптимизация: меньше точек при маленьком радиусе
        const points = radius < 50 ? 16 : radius < 100 ? 32 : 64
        const vertices = []

        // Вычисляем смещения один раз
        const latOffset = radius / 111320
        const lngOffset = radius / (111320 * Math.cos((lat * Math.PI) / 180))

        for (let i = 0; i < points; i++) {
          const angle = (i / points) * 2 * Math.PI
          vertices.push([lng + Math.cos(angle) * lngOffset, lat + Math.sin(angle) * latOffset])
        }
        vertices.push(vertices[0]) // Замыкаем полигон

        geometry = {
          type: 'Polygon',
          coordinates: [vertices]
        }
        break
      }

      case 'semicircle': {
        const { coordinates, radius, orientation } = shape
        const [lng, lat] = coordinates

        // Оптимизация: меньше точек для полукруга
        const points = radius < 50 ? 8 : radius < 100 ? 16 : 32
        const vertices = [[lng, lat]] // Начинаем с центра

        // Вычисляем углы один раз
        const { startAngle, endAngle } = getSemicircleAngles(orientation)

        // Вычисляем смещения один раз
        const latOffset = radius / 111320
        const lngOffset = radius / (111320 * Math.cos((lat * Math.PI) / 180))

        // Добавляем точки дуги
        for (let i = 0; i <= points; i++) {
          const angle = startAngle + (i / points) * (endAngle - startAngle)
          vertices.push([lng + Math.cos(angle) * lngOffset, lat + Math.sin(angle) * latOffset])
        }
        vertices.push([lng, lat]) // Замыкаем полигон

        geometry = {
          type: 'Polygon',
          coordinates: [vertices]
        }
        break
      }

      default: {
        // Для неизвестных типов или точек
        geometry = {
          type: 'Point',
          coordinates: shape.coordinates || [0, 0]
        }
      }
    }

    // Кэшируем результат
    geometryCache.set(cacheKey, geometry)
    return geometry
  }
  // Вспомогательные функции
  const getSemicircleAngles = (orientation) => {
    switch (orientation) {
      case 'north':
        return { startAngle: Math.PI, endAngle: 2 * Math.PI }
      case 'east':
        return { startAngle: Math.PI * 1.5, endAngle: Math.PI * 0.5 }
      case 'south':
        return { startAngle: 0, endAngle: Math.PI }
      case 'west':
        return { startAngle: Math.PI * 0.5, endAngle: Math.PI * 1.5 }
      default:
        return { startAngle: 0, endAngle: Math.PI }
    }
  }

  // Упрощение полигона (алгоритм Рамера-Дугласа-Пекера)
  const simplifyPolygon = (coordinates, tolerance = 0.0001) => {
    if (coordinates.length <= 10) return coordinates

    // Берем каждую 5-ю точку для упрощения
    const simplified = []
    for (let i = 0; i < coordinates.length; i += 5) {
      simplified.push(coordinates[i])
    }

    // Замыкаем полигон если нужно
    if (simplified[0] !== simplified[simplified.length - 1]) {
      simplified.push(simplified[0])
    }

    return simplified
  }

  // Добавление SVG-маркеров на карту
  const addCustomMarkersToMap = () => {
    props.mapMarkers.forEach((markerData) => {
      if (!markerData || !markerData.coordinates) return

      // Создаем элемент для SVG маркера
      const el = document.createElement('div')
      el.className = 'map-icon'
      el.style.width = `${markerData.size || 40}px`
      el.style.height = `${markerData.size || 40}px`
      if (markerData.icon) {
        el.innerHTML = markerData.icon
      }

      // Создаем попап для краткой информации при наведении
      const popup = new mapboxgl.Popup({
        offset: 25,
        closeButton: false,
        closeOnClick: false
      }).setHTML(`<strong>${markerData.name || 'Маркер'}</strong>`)

      // Создаем и добавляем маркер на карту
      const marker = new mapboxgl.Marker(el)
        .setLngLat(markerData.coordinates)
        .setPopup(popup)
        .addTo(map.value)

      // Добавляем обработчики событий
      el.addEventListener('mouseenter', () => {
        popup.addTo(map.value)
      })

      el.addEventListener('mouseleave', () => {
        popup.remove()
      })

      el.addEventListener('click', () => {})

      // Сохраняем маркер в массиве для возможности очистки
      markers.value.push({ marker, markerData })
    })
  }

  const isManualSelection = ref(false)

  const highlightStand = (standId) => {
    isManualSelection.value = true

    highlightedAreaId.value = standId
    const currentMarker = markers.value.find(({ stand }) => stand?.id === standId)
    if (!currentMarker) return

    const el = currentMarker.marker.getElement()
    el.style.width = '40px'
    el.style.height = '40px'
    el.style.zIndex = '2'
    el.style.boxShadow = '0 0 10px rgba(0, 0, 0, 0.5)'

    // Напрямую управляем картой (без centerCoords)
    map.value?.flyTo({
      center: [currentMarker.stand.location.lng, currentMarker.stand.location.lat],
      zoom: 15,
      duration: 2000
    })

    setTimeout(() => {
      isManualSelection.value = false
    }, 1000)
  }

  const coordinateMarker = ref(null)
  const pendingMarkerCoords = ref(null)
  const hasMarker = ref(false)

  watch(
    () => props.showMapCoordinates,
    (newCoords) => {
      if (isManualSelection.value) return
      if (!newCoords || !Array.isArray(newCoords) || newCoords.length !== 2) return

      const [lng, lat] = newCoords
      hasMarker.value = true

      if (!map.value) {
        console.warn(
          'Карта ещё не инициализирована, сохраняем координаты для отложенной отрисовки маркера.'
        )
        pendingMarkerCoords.value = [lng, lat]
        return
      }

      if (coordinateMarker.value) coordinateMarker.value.remove()

      if (props.showMarker) {
        coordinateMarker.value = new mapboxgl.Marker({ color: '#ff0000' })
          .setLngLat([lng, lat])
          .addTo(map.value)
      }

      map.value.flyTo({
        center: [lng, lat],
        zoom: 16,
        duration: 2000
      })
    },
    { immediate: true }
  )

  // Выделение выбранной области
  const highlightArea = (areaId) => {
    isManualSelection.value = true

    // Сброс предыдущего выделения
    if (highlightedAreaId.value && map.value.getSource('stands-source')) {
      map.value.setFeatureState(
        { source: 'stands-source', id: highlightedAreaId.value },
        { highlighted: false }
      )
    }

    // Установка нового выделения
    highlightedAreaId.value = areaId
    if (map.value.getSource('stands-source')) {
      map.value.setFeatureState({ source: 'stands-source', id: areaId }, { highlighted: true })
    }

    // Находим стенд для flyTo
    const stand = props.standData.find((s) => s.id === areaId)
    if (stand && stand.shape) {
      try {
        const bounds = getBoundingBox(stand.shape)
        map.value.fitBounds(bounds, {
          padding: 50, // Уменьшил padding для лучшего отображения
          duration: 1000,
          maxZoom: 17 // Ограничиваем максимальный зум
        })
      } catch (e) {
        console.error('Ошибка при fitBounds:', e)
        // Fallback к flyTo если fitBounds не сработал
        const center = getShapeCenter(stand.shape)
        map.value.flyTo({
          center,
          zoom: 16,
          duration: 1000
        })
      }
    }

    setTimeout(() => {
      isManualSelection.value = false
    }, 1000)
  }

  // Получение ограничивающего прямоугольника для фигуры
  const getBoundingBox = (shape) => {
    switch (shape.type) {
      case 'rectangle':
        // Прямоугольник уже определен как ограничивающий прямоугольник
        return [
          shape.coordinates[0], // Юго-западный угол
          shape.coordinates[1] // Северо-восточный угол
        ]

      case 'polygon':
        // Находим минимальные и максимальные координаты
        const lngs = shape.coordinates.map((p) => p[0])
        const lats = shape.coordinates.map((p) => p[1])
        return [
          [Math.min(...lngs), Math.min(...lats)], // Юго-западный угол
          [Math.max(...lngs), Math.max(...lats)] // Северо-восточный угол
        ]

      case 'circle':
        // Вычисляем ограничивающий прямоугольник для круга
        const [lng, lat] = shape.coordinates
        const latOffset = shape.radius / 111320
        const lngOffset = shape.radius / (111320 * Math.cos((lat * Math.PI) / 180))
        return [
          [lng - lngOffset, lat - latOffset], // Юго-западный угол
          [lng + lngOffset, lat + latOffset] // Северо-восточный угол
        ]

      case 'semicircle':
        // Вычисляем ограничивающий прямоугольник для полукруга
        const [semiLng, semiLat] = shape.coordinates
        const semiLatOffset = shape.radius / 111320
        const semiLngOffset = shape.radius / (111320 * Math.cos((semiLat * Math.PI) / 180))

        // В зависимости от ориентации меняем ограничивающий прямоугольник
        switch (shape.orientation) {
          case 'north':
            return [
              [semiLng - semiLngOffset, semiLat],
              [semiLng + semiLngOffset, semiLat + semiLatOffset]
            ]
          case 'east':
            return [
              [semiLng, semiLat - semiLatOffset],
              [semiLng + semiLngOffset, semiLat + semiLatOffset]
            ]
          case 'south':
            return [
              [semiLng - semiLngOffset, semiLat - semiLatOffset],
              [semiLng + semiLngOffset, semiLat]
            ]
          case 'west':
            return [
              [semiLng - semiLngOffset, semiLat - semiLatOffset],
              [semiLng, semiLat + semiLatOffset]
            ]
          default:
            return [
              [semiLng - semiLngOffset, semiLat - semiLatOffset],
              [semiLng + semiLngOffset, semiLat]
            ]
        }

      default:
        // По умолчанию возвращаем небольшой квадрат вокруг точки
        const [defLng, defLat] = shape.coordinates
        return [
          [defLng - 0.001, defLat - 0.001],
          [defLng + 0.001, defLat + 0.001]
        ]
    }
  }

  // Определение размера текста в зависимости от размера области
  const getTextSizeByArea = (stand) => {
    if (!stand.shape) return 16

    // Логика определения размера области (упрощенная версия)
    let areaEstimate = 1
    if (stand.shape.type === 'circle') {
      areaEstimate = Math.PI * Math.pow(stand.shape.radius, 2)
    } else if (stand.shape.type === 'rectangle' || stand.shape.type === 'polygon') {
      // Примерная оценка площади
      const coords =
        stand.shape.type === 'rectangle'
          ? [stand.shape.coordinates[0], stand.shape.coordinates[1]]
          : stand.shape.coordinates

      const lngs = coords.map((p) => p[0])
      const lats = coords.map((p) => p[1])
      areaEstimate =
        (Math.max(...lngs) - Math.min(...lngs)) * (Math.max(...lats) - Math.min(...lats))
    }

    return areaEstimate > 0.0001 ? 24 : areaEstimate > 0.00005 ? 20 : 16
  }

  // Очистка всех маркеров с карты
  const clearMarkers = () => {
    markers.value.forEach(({ marker }) => {
      marker.remove()
    })
    markers.value = []
  }

  // Очистка всех элементов карты
  const clearMapElements = () => {
    // Удаляем слои и источники
    mapAreas.value.forEach((area) => {
      if (map.value.getLayer(area.outlineId)) {
        map.value.removeLayer(area.outlineId)
      }
      if (map.value.getLayer(area.id)) {
        map.value.removeLayer(area.id)
      }
      if (map.value.getSource(area.sourceId)) {
        map.value.removeSource(area.sourceId)
      }
      // Удаляем текстовый слой, если он есть
      if (area.textId && map.value.getLayer(area.textId)) {
        map.value.removeLayer(area.textId)
      }
    })

    mapAreas.value = []
    highlightedAreaId.value = null

    // Очищаем маркеры
    clearMarkers()
  }

  // Сброс выделения всех областей
  const resetHighlights = () => {
    // Сбрасываем выделение маркеров
    if (highlightedAreaId.value) {
      const prevMarker = markers.value.find(
        ({ stand }) => stand && stand.id === highlightedAreaId.value
      )
      if (prevMarker) {
        const el = prevMarker.marker.getElement()
        el.style.width = '30px'
        el.style.height = '30px'
        el.style.zIndex = '1'
        el.style.boxShadow = 'none'
      }

      // Сбрасываем выделение областей
      const prevArea = mapAreas.value.find((area) => area.standId === highlightedAreaId.value)
      if (prevArea) {
        const stand = props.standData.find((s) => s.id === highlightedAreaId.value)

        if (stand && stand.shape && stand.shape.style) {
          map.value.setPaintProperty(prevArea.id, 'fill-color', stand.shape.style.fillColor)
          map.value.setPaintProperty(
            prevArea.id,
            'fill-opacity',
            stand.shape.style.fillOpacity || 0.4
          )
          map.value.setPaintProperty(
            prevArea.outlineId,
            'line-width',
            stand.shape.style.strokeWidth || 2
          )

          // Восстанавливаем размер текста, если это родительская зона
          if (prevArea.textId) {
            map.value.setLayoutProperty(prevArea.textId, 'text-size', getTextSizeByArea(stand))
          }
        }
      }

      highlightedAreaId.value = null
    }

    // Отдаляем карту для обзора всей территории ВДНХ
    map.value.flyTo({
      center: [37.634255, 55.83291], // Центр ВДНХ
      zoom: 15,
      duration: 2000
    })
  }
</script>

<style>
  .map-container {
    position: relative;
    width: 100%;
    height: 550px;
    border-radius: 8px;
    overflow: hidden;
    will-change: transform;
    contain: strict;
  }

  #map {
    width: 100%;
    height: 100%;
  }

  .map-marker {
    width: 30px;
    height: 30px;
    background-color: #ff0000;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: bold;
    cursor: pointer;
    transition: all 0.3s ease;
  }

  .map-marker:hover {
    transform: scale(1.1);
  }

  .map-icon {
    cursor: pointer;
    transition: all 0.3s ease;
    background-color: transparent;
  }

  .map-icon:hover {
    transform: scale(1.1);
  }

  .map-icon svg {
    width: 100%;
    height: 100%;
  }

  .map-controls {
    position: absolute;
    top: 10px;
    right: 10px;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .control-button {
    background-color: white;
    border: 1px solid #ccc;
    border-radius: 4px;
    padding: 8px 12px;
    cursor: pointer;
    font-size: 14px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  .control-button:hover {
    background-color: #f8f8f8;
  }

  /* Стили для текстовых меток на карте */
  .mapboxgl-map .mapbox-gl-canvas {
    z-index: 1;
  }

  .mapboxgl-map .parent-area-label {
    font-family: 'Open Sans', 'Arial', sans-serif;
    font-weight: 700;
    pointer-events: none;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .temporary-marker {
    z-index: 9999;
  }

  .style-controls {
    position: absolute;
    bottom: 0;
    left: 10px;
    display: flex;
    gap: 5px;
    margin-bottom: 5px;
    flex-wrap: wrap;
    max-width: 350px;
  }

  .style-button {
    padding: 6px 10px;
    background-color: white;
    border: 1px solid #ddd;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
    transition: all 0.2s;
  }

  .style-button:hover {
    background-color: #f5f5f5;
    color: #0068b2;
  }

  .active-style {
    background-color: #0068b2;
    color: white;
    border-color: #0068b2;
  }

  @media (max-width: 768px) {
    .style-controls {
      flex-direction: column;
    }

    .style-button {
      width: 100%;
    }
  }

  .logo-marker {
    width: 50px;
    height: 50px;
    border-radius: 4px;
    overflow: hidden;
    display: none;
  }

  .logo-container {
    width: 100%;
    height: 100%;
    background: white;
    display: none;
    align-items: center;
    justify-content: center;
    padding: 4px;
    box-sizing: border-box;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  }

  .logo-image {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }
</style>
