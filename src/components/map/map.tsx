"use client"

import { useEffect, useRef } from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

const customIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

const petIcon = L.divIcon({
  html: '<div style="background:#ec4899;border-radius:50%;width:30px;height:30px;display:flex;align-items:center;justify-content:center;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.2);"><span style="font-size:14px;">🐾</span></div>',
  className: "pet-marker",
  iconSize: [30, 30],
  iconAnchor: [15, 15],
})

export default function Map() {
  const mapRef = useRef<L.Map | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    mapRef.current = L.map(containerRef.current).setView([39.9042, 116.4074], 12)

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(mapRef.current)

    const places = [
      { name: "朝阳公园", lat: 39.9214, lng: 116.4885, pets: 23 },
      { name: "宠物主题咖啡厅", lat: 39.9123, lng: 116.4321, pets: 15 },
      { name: "滨江绿地", lat: 39.9289, lng: 116.4567, pets: 31 },
      { name: "社区宠物乐园", lat: 39.8956, lng: 116.4212, pets: 18 },
    ]

    places.forEach((place) => {
      const marker = L.marker([place.lat, place.lng], { icon: petIcon }).addTo(mapRef.current!)
      marker.bindPopup(`
        <div style="min-width:120px;">
          <strong>${place.name}</strong>
          <p style="margin:4px 0 0;font-size:12px;color:#666;">
            🐾 ${place.pets} 只宠物在这里
          </p>
        </div>
      `)
    })

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [])

  return (
    <div ref={containerRef} className="w-full h-full" />
  )
}
