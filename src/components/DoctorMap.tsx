"use client";

import L from "leaflet";
import { useEffect } from "react";
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";

export interface MapPin {
  id: string;
  lat: number;
  lng: number;
  label: string;
  initials?: string;
  hue?: number;
  photo?: string;
  score?: number;
  kind: "doctor" | "hospital";
  active?: boolean;
  minor?: boolean; // smaller pin for small hospitals
}

function pinIcon(p: MapPin) {
  if (p.kind === "hospital") {
    const w = p.minor ? 32 : 44;
    const h = p.minor ? 38 : 52;
    return L.divIcon({
      className: "",
      iconSize: [w, h],
      iconAnchor: [w / 2, h - 2],
      html: `<svg viewBox="0 0 120 120" width="${w}" height="${h}" style="filter:drop-shadow(0 6px 8px rgba(27,22,38,.35))"><path d="M60 112 C60 112 22 74 22 48 a38 38 0 0 1 76 0 C98 74 60 112 60 112 Z" fill="#1B1626"/><path d="M50 40 v-3 a6 6 0 0 1 6 -6 h8 a6 6 0 0 1 6 6 v3" fill="none" stroke="#E4D8FB" stroke-width="5" stroke-linecap="round"/><rect x="36" y="38" width="48" height="36" rx="13" fill="#1B1626" stroke="#E4D8FB" stroke-width="3"/><path d="M49 54 c7 6 15 6 22 0" fill="none" stroke="#F2896A" stroke-width="5" stroke-linecap="round"/></svg>`,
    });
  }
  const size = p.active ? 52 : 42;
  const ring = p.active ? "#6F52E6" : "#fff";
  return L.divIcon({
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div style="position:relative;width:${size}px;height:${size}px;border-radius:999px;border:3px solid ${ring};box-shadow:0 6px 14px -4px rgba(27,22,38,.45);background:${p.photo ? `url('${p.photo}') center/cover no-repeat,` : ""}radial-gradient(120% 120% at 20% 10%, hsl(${p.hue} 70% 62%), hsl(${((p.hue ?? 0) + 30) % 360} 55% 36%));display:flex;align-items:center;justify-content:center;color:#fff;font:700 ${size * 0.33}px var(--font-dm),sans-serif;transition:all .2s">${p.photo ? "" : p.initials}${
      p.score !== undefined ? `<span style="position:absolute;right:-8px;top:-8px;background:#fff;color:#5238C4;border-radius:999px;padding:1px 5px;font-size:10px;box-shadow:0 2px 6px rgba(0,0,0,.15)">${p.score}</span>` : ""
    }</div>`,
  });
}

function Fit({ pins }: { pins: MapPin[] }) {
  const map = useMap();
  useEffect(() => {
    if (!pins.length) return;
    const b = L.latLngBounds(pins.map((p) => [p.lat, p.lng] as [number, number]));
    map.fitBounds(b, { padding: [50, 50], maxZoom: 8 });
  }, [map, pins.length]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export default function DoctorMap({ pins, onSelect, lines = [] }: { pins: MapPin[]; onSelect?: (id: string) => void; lines?: [number, number][][] }) {
  return (
    <MapContainer center={[-32, 147]} zoom={6} scrollWheelZoom className="h-full w-full" zoomControl={false} attributionControl>
      <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}" attribution="Tiles &copy; Esri, HERE, Garmin, &copy; OpenStreetMap contributors" maxZoom={16} />
      {lines.map((l, i) => (
        <Polyline key={i} positions={l} pathOptions={{ color: "#6F52E6", weight: 2, dashArray: "6 6", opacity: 0.7 }} />
      ))}
      {pins.map((p) => (
        <Marker key={p.id} position={[p.lat, p.lng]} icon={pinIcon(p)} eventHandlers={{ click: () => onSelect?.(p.id) }} zIndexOffset={p.kind === "hospital" ? 1000 : p.active ? 900 : 0}>
          <Tooltip direction="top" offset={[0, p.kind === "hospital" ? -46 : -20]}>{p.label}</Tooltip>
        </Marker>
      ))}
      <Fit pins={pins} />
    </MapContainer>
  );
}
