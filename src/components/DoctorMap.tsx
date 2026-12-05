"use client";

import "@maplibre/maplibre-gl-leaflet";
import L from "leaflet";
import type { StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useState } from "react";
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";
import { loadSatchelMapStyle } from "@/lib/mapStyle";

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
  /* the signed-in hospital: a larger pin with its name always shown */
  home?: boolean;
}

function pinIcon(p: MapPin) {
  if (p.kind === "hospital") {
    const w = p.home ? 56 : 40;
    const h = Math.round(w * 1.2);
    const ring = p.home
      ? `<span style="position:absolute;left:50%;bottom:-10px;width:44px;height:16px;transform:translateX(-50%);border-radius:999px;background:rgba(111,82,230,.22);box-shadow:0 0 0 6px rgba(111,82,230,.1)"></span>`
      : "";
    return L.divIcon({
      className: "",
      iconSize: [w, h],
      iconAnchor: [w / 2, h - 2],
      html: `<div style="position:relative;width:${w}px;height:${h}px">${ring}<svg viewBox="0 0 100 120" width="${w}" height="${h}" style="position:relative;filter:drop-shadow(0 6px 8px rgba(27,22,38,.35))"><path d="M50 116 C50 116 10 76 10 48 a40 40 0 0 1 80 0 C90 76 50 116 50 116 Z" fill="${p.home ? "#6F52E6" : "#1B1626"}" stroke="#fff" stroke-width="5"/><path d="M42 28 h16 v14 h14 v16 h-14 v14 h-16 v-14 h-14 v-16 h14 Z" fill="#fff"/></svg></div>`,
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

/* a moving vehicle on a transfer route, such as the retrieval plane */
export interface MapVehicle {
  kind: "plane" | "ambulance";
  lat: number;
  lng: number;
  heading: number; // degrees clockwise from north
  label: string;
}

const PLANE = "M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z";

const AMBULANCE = `<path d="M10 10H6"/><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.502l-1.539-3.076A1 1 0 0 0 16.382 8H14"/><path d="M8 8v4"/><path d="M9 18h6"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>`;

function vehicleIcon(v: MapVehicle) {
  // the plane drawing points north-east, so turn it 45 degrees less than the heading;
  // the ambulance is drawn side-on facing east, so mirror it when heading west
  const glyph =
    v.kind === "plane"
      ? `<svg viewBox="0 0 24 24" width="20" height="20" fill="#fff" stroke="#fff" stroke-width="1.2" stroke-linejoin="round" style="transform:rotate(${v.heading - 45}deg)"><path d="${PLANE}"/></svg>`
      : `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="transform:scaleX(${v.heading < 0 ? -1 : 1})">${AMBULANCE}</svg>`;
  return L.divIcon({
    className: "",
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    // the position is worked out from times and distance, not tracked, so say so under the plane
    html: `<div style="position:relative;width:38px;height:38px;border-radius:999px;background:#6F52E6;border:3px solid #fff;box-shadow:0 6px 14px -4px rgba(27,22,38,.5);display:flex;align-items:center;justify-content:center">${glyph}<span style="position:absolute;top:40px;left:50%;transform:translateX(-50%);white-space:nowrap;padding:1px 6px;border-radius:999px;background:rgba(255,255,255,.8);color:#6B6478;font:500 10.5px var(--font-dm),sans-serif">Estimated position</span></div>`,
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

let stylePromise: Promise<StyleSpecification> | null = null;
const satchelStyle = () => (stylePromise ??= loadSatchelMapStyle().catch((e) => { stylePromise = null; throw e; }));

/* the vector basemap; falls back to raster tiles if the style can't load */
export function Basemap() {
  const map = useMap();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let layer: L.MaplibreGL | null = null;
    let live = true;
    satchelStyle()
      .then((style) => {
        if (!live) return;
        layer = L.maplibreGL({ style }).addTo(map);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
      layer?.remove();
    };
  }, [map]);
  return failed ? (
    <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}" attribution="Tiles &copy; Esri &mdash; Esri, HERE, Garmin, USGS, FAO, NPS, &copy; OpenStreetMap contributors and the GIS User Community" maxZoom={16} />
  ) : null;
}

export default function DoctorMap({ pins, onSelect, lines = [], vehicle }: { pins: MapPin[]; onSelect?: (id: string) => void; lines?: [number, number][][]; vehicle?: MapVehicle | null }) {
  return (
    <MapContainer center={[-32, 147]} zoom={6} scrollWheelZoom className="h-full w-full" zoomControl={false} attributionControl>
      <Basemap />
      {lines.map((l, i) => (
        <Polyline key={i} positions={l} pathOptions={{ color: "#6F52E6", weight: 2, dashArray: "6 6", opacity: 0.7 }} />
      ))}
      {pins.map((p) => (
        <Marker key={p.id} position={[p.lat, p.lng]} icon={pinIcon(p)} eventHandlers={{ click: () => onSelect?.(p.id) }} zIndexOffset={p.active ? 1200 : p.home ? 1100 : p.kind === "hospital" ? 1000 : 0}>
          <Tooltip direction="top" offset={[0, p.kind === "hospital" ? (p.home ? -66 : -46) : -20]} permanent={p.home} className={p.home ? "font-bold" : undefined}>
            {p.label}
          </Tooltip>
        </Marker>
      ))}
      {vehicle && (
        <Marker position={[vehicle.lat, vehicle.lng]} icon={vehicleIcon(vehicle)} zIndexOffset={1500}>
          <Tooltip direction="top" offset={[0, -20]}>{vehicle.label}</Tooltip>
        </Marker>
      )}
      <Fit pins={pins} />
    </MapContainer>
  );
}
