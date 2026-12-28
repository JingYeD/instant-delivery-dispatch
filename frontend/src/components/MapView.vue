<template>
  <div class="map-box">
    <div ref="mapEl" class="leaflet-map" aria-label="真实地图回放"></div>
    <div v-if="!frames.length" class="map-empty">运行后在这里查看真实地图上的骑手与订单</div>
    <div class="map-note">底图：OpenStreetMap · 合成路网按演示锚点（上海）投影；标记为当前帧的骑手与订单。</div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const props = defineProps({
  frames: { type: Array, default: () => [] },
  frameIndex: { type: Number, default: 0 },
  orders: { type: Array, default: () => [] },
  networkSize: { type: Number, default: 12 },
  spacingM: { type: Number, default: 120 },
  selectedOrder: { type: [Number, String], default: null },
})

const ORIGIN = { lat: 31.2304, lon: 121.4737 }
const mapEl = ref(null)
let map = null
let zoneLayer = null
let markerLayer = null

function nodeLatLon(node) {
  const n = Math.max(2, Number(props.networkSize) || 12)
  const spacing = Number(props.spacingM) || 120
  const row = Math.floor(Number(node) / n)
  const col = Number(node) % n
  const center = ((n - 1) * spacing) / 2
  const east = col * spacing - center
  const north = center - row * spacing
  const lat = ORIGIN.lat + north / 111320
  const lon = ORIGIN.lon + east / (111320 * Math.cos((ORIGIN.lat * Math.PI) / 180))
  return [lat, lon]
}

function gridBounds() {
  const n = Math.max(2, Number(props.networkSize) || 12)
  return L.latLngBounds(nodeLatLon(0), nodeLatLon(n * n - 1))
}

function fitBounds() {
  if (!map) return
  map.fitBounds(gridBounds(), { padding: [26, 26] })
}

function render() {
  if (!map || !markerLayer) return
  markerLayer.clearLayers()
  const frame = props.frames[props.frameIndex]
  if (!frame) return
  const statusMap = frame.order_states || {}
  const selected = props.selectedOrder === null || props.selectedOrder === undefined
    ? null
    : Number(props.selectedOrder)

  for (const order of props.orders) {
    const st = statusMap[String(order.order_id)]
    if (!st) continue
    const isSelected = selected !== null && Number(order.order_id) === selected
    const done = ['delivered', 'timed_out', 'cancelled'].includes(st)
    if (done && !isSelected) continue
    const pickup = nodeLatLon(order.pickup_node)
    const dropoff = nodeLatLon(order.dropoff_node)
    const dropColor = st === 'delivered' ? '#10b981' : st === 'timed_out' ? '#c0394b' : '#3b82f6'
    markerLayer.addLayer(
      L.circleMarker(pickup, {
        radius: isSelected ? 8 : 4,
        color: isSelected ? '#172d4d' : '#ffffff',
        weight: isSelected ? 3 : 1,
        fillColor: '#f59e0b',
        fillOpacity: 0.95,
      }).bindTooltip(`订单 #${order.order_id} 取货 · ${st}`)
    )
    markerLayer.addLayer(
      L.circleMarker(dropoff, {
        radius: isSelected ? 8 : 4,
        color: isSelected ? '#172d4d' : '#ffffff',
        weight: isSelected ? 3 : 1,
        fillColor: dropColor,
        fillOpacity: 0.95,
      }).bindTooltip(`订单 #${order.order_id} 送达 · ${st}`)
    )
    if (isSelected) {
      markerLayer.addLayer(
        L.polyline([pickup, dropoff], {
          color: '#d9670f', weight: 2, opacity: 0.75, dashArray: '5 4',
        })
      )
    }
  }

  const riderPositions = frame.rider_positions || {}
  const riderTargets = frame.rider_targets || {}
  for (const key of Object.keys(riderPositions)) {
    const riderId = Number(key)
    const here = nodeLatLon(riderPositions[key])
    const target = riderTargets[key]
    const active = target !== null && target !== undefined
    if (active) {
      markerLayer.addLayer(
        L.polyline([here, nodeLatLon(target)], {
          color: '#1f6feb', weight: 1, opacity: 0.35, dashArray: '4 4',
        })
      )
    }
    markerLayer.addLayer(
      L.circleMarker(here, {
        radius: active ? 6 : 4,
        color: '#ffffff',
        weight: 1,
        fillColor: active ? '#1f6feb' : '#8896a8',
        fillOpacity: 0.95,
      }).bindTooltip(`骑手 #${riderId}${active ? ' · 在途' : ' · 空闲'}`)
    )
  }
}

function redrawZone() {
  if (!map || !zoneLayer) return
  zoneLayer.clearLayers()
  zoneLayer.addLayer(
    L.rectangle(gridBounds(), {
      color: '#1f6feb', weight: 1.5, opacity: 0.7, fill: false, dashArray: '6 5',
    })
  )
}

function refreshLayout() {
  redrawZone()
  fitBounds()
  render()
}

onMounted(() => {
  map = L.map(mapEl.value, { zoomControl: true, attributionControl: true }).setView(
    [ORIGIN.lat, ORIGIN.lon], 14
  )
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(map)
  zoneLayer = L.layerGroup().addTo(map)
  markerLayer = L.layerGroup().addTo(map)
  refreshLayout()
})

onBeforeUnmount(() => {
  if (map) map.remove()
  map = null
  zoneLayer = null
  markerLayer = null
})

watch(
  () => [props.networkSize, props.spacingM],
  () => refreshLayout()
)
watch(
  () => [props.frameIndex, props.frames, props.orders, props.selectedOrder],
  () => render()
)
</script>

<style scoped>
.map-box { position: relative; border: 1px solid var(--line); border-radius: 12px; overflow: hidden; background: #eef4fb; }
.leaflet-map { width: 100%; height: 520px; }
.map-note { padding: 7px 11px; color: var(--muted); font-size: 12px; line-height: 1.45; background: #f8fafc; border-top: 1px solid var(--line); }
.map-empty { position: absolute; inset: 0; display: grid; place-items: center; color: var(--muted); pointer-events: none; font-size: 16px; background: rgba(248,251,255,.65); }
@media (max-width: 640px) { .leaflet-map { height: 360px; } }
</style>
