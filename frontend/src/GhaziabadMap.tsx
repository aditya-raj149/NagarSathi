import { useEffect, useRef } from 'react'
import {
  Map as MapLibreMap,
  NavigationControl,
  Marker,
  Popup,
} from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

export default function GhaziabadMap() {
  const mapContainer = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    async function initializeMap() {
      if (!mapContainer.current) return

      const map = new MapLibreMap({
        container: mapContainer.current,
        style: {
          version: 8,
          sources: {
            osm: {
              type: 'raster',
              tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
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

      try {
        const complaints = await fetch(`${API_URL}/api/v1/complaints`)
          .then((response) => response.json())

        complaints.forEach((item: {
          latitude: number
          longitude: number
          id: string
          issue: string
          area: string
          priority: string
        }) => {
          const colors: Record<string, string> = {
            Critical: '#dc2626',
            High: '#f97316',
            Medium: '#2563eb',
            Low: '#16a34a',
          }

          const marker = document.createElement('div')
          marker.style.width = '18px'
          marker.style.height = '18px'
          marker.style.borderRadius = '50%'
          marker.style.backgroundColor = colors[item.priority] || '#64748b'
          marker.style.border = '3px solid white'
          marker.style.boxShadow = '0 2px 8px #0005'

          new Marker({ element: marker })
            .setLngLat([item.longitude, item.latitude])
            .setPopup(
              new Popup().setHTML(
                `<strong>${item.issue}</strong><br/>
                ID: ${item.id}<br/>
                Area: ${item.area}<br/>
                Priority: ${item.priority}`
              )
            )
            .addTo(map)
        })
      } catch (error) {
        console.error('Complaint markers failed to load:', error)
      }

      try {
        const hotspots = await fetch(`${API_URL}/api/v1/hotspots`)
          .then((response) => response.json())

        hotspots.forEach((hotspot: {
          hotspot_id: number
          complaint_count: number
          latitude: number
          longitude: number
          issues: string[]
        }) => {
          const marker = document.createElement('div')
          marker.style.width = '34px'
          marker.style.height = '34px'
          marker.style.borderRadius = '50%'
          marker.style.backgroundColor = '#dc2626'
          marker.style.border = '4px solid white'
          marker.style.boxShadow = '0 0 18px #dc2626'
          marker.style.cursor = 'pointer'

          new Marker({ element: marker })
            .setLngLat([hotspot.longitude, hotspot.latitude])
            .setPopup(
              new Popup().setHTML(
                `<strong>Hotspot #${hotspot.hotspot_id}</strong>
                <br/>Complaints: ${hotspot.complaint_count}
                <br/>Issues: ${hotspot.issues.join(', ')}
                <br/>Location: ${hotspot.latitude.toFixed(5)}, ${hotspot.longitude.toFixed(5)}`
              )
            )
            .addTo(map)
        })
      } catch (error) {
        console.error('Hotspot markers failed to load:', error)
      }
    }

    initializeMap()

    return () => {
      if (mapContainer.current) {
        mapContainer.current.innerHTML = ''
      }
    }
  }, [])

  return (
    <div
      ref={mapContainer}
      style={{ width: '100%', height: '350px', borderRadius: '12px' }}
    />
  )
}
