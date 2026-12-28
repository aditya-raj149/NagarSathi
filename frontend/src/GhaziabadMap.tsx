
import { useEffect, useRef } from 'react'
import {
  Map as MapLibreMap,
  NavigationControl,
  Marker,
  Popup,
} from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'

export default function GhaziabadMap() {
  const mapContainer = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!mapContainer.current) return

    const map = new MapLibreMap({
      container: mapContainer.current,
      style: {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: [
        'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
      ],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [
    {
      id: 'osm',
      type: 'raster',
      source: 'osm',
    },
  ],
},
      center: [77.4538, 28.6692],
      zoom: 11,
    })

    map.addControl(new NavigationControl(), 'top-right')

    const complaints = [
      { lng: 77.4538, lat: 28.6692, color: '#ef4444', title: 'High Priority: Road Damage', area: 'Indirapuram' },
{ lng: 77.4410, lat: 28.6750, color: '#f59e0b', title: 'Medium Priority: Garbage', area: 'Vasundhara' },
{ lng: 77.4650, lat: 28.6600, color: '#22c55e', title: 'Low Priority: Waterlogging', area: 'Kaushambi' }
    ]

    complaints.forEach((item) => {
      const marker = document.createElement('div')
      marker.style.width = '18px'
      marker.style.height = '18px'
      marker.style.borderRadius = '50%'
      marker.style.backgroundColor = item.color
      marker.style.border = '3px solid white'
      marker.style.boxShadow = '0 2px 8px #0005'

      new Marker({ element: marker })
        .setLngLat([item.lng, item.lat])
.setPopup(
  new Popup().setHTML(
    `<strong>${item.title}</strong><br/>Area: ${item.area}<br/>Coordinates: ${item.lat.toFixed(5)}, ${item.lng.toFixed(5)}`
  )
)
        .addTo(map)
    })

    return () => map.remove()
  }, [])

  return (
    <div
      ref={mapContainer}
      style={{ width: '100%', height: '350px', borderRadius: '12px' }}
    />
  )
}
