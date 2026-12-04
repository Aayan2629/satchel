"use client";

import L from "leaflet";
import { useEffect, useRef, useState } from "react";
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
}

// pin markup shared by Apple Maps and the OpenStreetMap fallback
function pinHtml(p: MapPin) {
  if (p.kind === "hospital") return { w: 44, h: 52, centre: false, html: HOSPITAL_PIN };
  const size = p.active ? 52 : 42;
  const ring = p.active ? "#0f766e" : "#fff";
  return {
    w: size,
    h: size,
    centre: true,
    html: `<div style="position:relative;width:${size}px;height:${size}px;border-radius:999px;border:3px solid ${ring};box-shadow:0 6px 14px -4px rgba(10,46,44,.45);background:${p.photo ? `url('${p.photo}') center/cover no-repeat,` : ""}radial-gradient(120% 120% at 20% 10%, hsl(${p.hue} 70% 62%), hsl(${((p.hue ?? 0) + 30) % 360} 55% 36%));display:flex;align-items:center;justify-content:center;color:#fff;font:700 ${size * 0.33}px var(--font-dm),sans-serif;cursor:pointer">${p.photo ? "" : p.initials}${
      p.score !== undefined ? `<span style="position:absolute;right:-8px;top:-8px;background:#fff;color:#0f766e;border-radius:999px;padding:1px 5px;font-size:10px;box-shadow:0 2px 6px rgba(0,0,0,.15)">${p.score}</span>` : ""
    }</div>`,
  };
}

const HOSPITAL_PIN = `<svg viewBox="0 0 120 120" width="44" height="52" style="filter:drop-shadow(0 6px 8px rgba(10,46,44,.35))"><path d="M60 112 C60 112 22 74 22 48 a38 38 0 0 1 76 0 C98 74 60 112 60 112 Z" fill="#0a2e2c"/><path d="M51 36 v-3 a5 5 0 0 1 5 -5 h8 a5 5 0 0 1 5 5 v3" fill="none" stroke="#14b8a6" stroke-width="5" stroke-linecap="round"/><rect x="38" y="36" width="44" height="30" rx="8" fill="#14b8a6"/><rect x="56" y="44" width="8" height="14" rx="2" fill="#0a2e2c"/><rect x="53" y="47" width="14" height="8" rx="2" fill="#0a2e2c"/></svg>`;

function pinIcon(p: MapPin) {
  if (p.kind === "hospital") {
    return L.divIcon({
      className: "",
      iconSize: [44, 52],
      iconAnchor: [22, 50],
      html: `<svg viewBox="0 0 120 120" width="44" height="52" style="filter:drop-shadow(0 6px 8px rgba(10,46,44,.35))"><path d="M60 112 C60 112 22 74 22 48 a38 38 0 0 1 76 0 C98 74 60 112 60 112 Z" fill="#0a2e2c"/><path d="M51 36 v-3 a5 5 0 0 1 5 -5 h8 a5 5 0 0 1 5 5 v3" fill="none" stroke="#14b8a6" stroke-width="5" stroke-linecap="round"/><rect x="38" y="36" width="44" height="30" rx="8" fill="#14b8a6"/><rect x="56" y="44" width="8" height="14" rx="2" fill="#0a2e2c"/><rect x="53" y="47" width="14" height="8" rx="2" fill="#0a2e2c"/></svg>`,
    });
  }
  const size = p.active ? 52 : 42;
  const ring = p.active ? "#0f766e" : "#fff";
  return L.divIcon({
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div style="position:relative;width:${size}px;height:${size}px;border-radius:999px;border:3px solid ${ring};box-shadow:0 6px 14px -4px rgba(10,46,44,.45);background:${p.photo ? `url('${p.photo}') center/cover no-repeat,` : ""}radial-gradient(120% 120% at 20% 10%, hsl(${p.hue} 70% 62%), hsl(${((p.hue ?? 0) + 30) % 360} 55% 36%));display:flex;align-items:center;justify-content:center;color:#fff;font:700 ${size * 0.33}px var(--font-dm),sans-serif;transition:all .2s">${p.photo ? "" : p.initials}${
      p.score !== undefined ? `<span style="position:absolute;right:-8px;top:-8px;background:#fff;color:#0f766e;border-radius:999px;padding:1px 5px;font-size:10px;box-shadow:0 2px 6px rgba(0,0,0,.15)">${p.score}</span>` : ""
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

function LeafletMap({ pins, onSelect, lines = [] }: { pins: MapPin[]; onSelect?: (id: string) => void; lines?: [number, number][][] }) {
  return (
    <MapContainer center={[-32, 147]} zoom={6} scrollWheelZoom className="h-full w-full" zoomControl={false} attributionControl>
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap contributors' className="osm-soft" />
      {lines.map((l, i) => (
        <Polyline key={i} positions={l} pathOptions={{ color: "#0f766e", weight: 2, dashArray: "6 6", opacity: 0.7 }} />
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

type MapProps = { pins: MapPin[]; onSelect?: (id: string) => void; lines?: [number, number][][] };

// Apple Maps when a MapKit JS token is set, otherwise OpenStreetMap
export default function DoctorMap(props: MapProps) {
  const [failed, setFailed] = useState(false);
  if (!process.env.NEXT_PUBLIC_MAPKIT_TOKEN || failed) return <LeafletMap {...props} />;
  return <AppleMap {...props} onFail={() => setFailed(true)} />;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
let mapkitReady: Promise<any> | null = null;
function loadMapKit(): Promise<any> {
  if (mapkitReady) return mapkitReady;
  mapkitReady = new Promise((resolve, reject) => {
    const w = window as any;
    if (w.mapkit?.Map) return resolve(w.mapkit);
    const s = document.createElement("script");
    s.src = "https://cdn.apple-mapkit.com/mk/5.x.x/mapkit.js";
    s.crossOrigin = "anonymous";
    s.onload = () => {
      w.mapkit.init({ authorizationCallback: (done: (t: string) => void) => done(process.env.NEXT_PUBLIC_MAPKIT_TOKEN!), language: "en-AU" });
      resolve(w.mapkit);
    };
    s.onerror = reject;
    document.head.appendChild(s);
  });
  return mapkitReady;
}

function AppleMap({ pins, onSelect, lines = [], onFail }: MapProps & { onFail: () => void }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const mk = useRef<any>(null);
  const [ready, setReady] = useState(false);
  const fitted = useRef(false);
  const sig = JSON.stringify([pins, lines]);
  const pick = useRef(onSelect);
  pick.current = onSelect;

  useEffect(() => {
    let dead = false;
    loadMapKit()
      .then((mapkit) => {
        if (dead || !el.current) return;
        mk.current = mapkit;
        mapkit.addEventListener("error", () => onFail());
        map.current = new mapkit.Map(el.current, {
          colorScheme: mapkit.Map.ColorSchemes.Light,
          showsCompass: mapkit.FeatureVisibility.Hidden,
          showsScale: mapkit.FeatureVisibility.Hidden,
          showsMapTypeControl: false,
          isRotationEnabled: false,
          pointOfInterestFilter: mapkit.PointOfInterestFilter.including([mapkit.PointOfInterestCategory.Hospital, mapkit.PointOfInterestCategory.Airport]),
          region: new mapkit.CoordinateRegion(new mapkit.Coordinate(-32, 147), new mapkit.CoordinateSpan(8, 10)),
        });
        setReady(true);
      })
      .catch(() => onFail());
    return () => {
      dead = true;
      map.current?.destroy();
      map.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const mapkit = mk.current;
    const m = map.current;
    if (!ready || !mapkit || !m) return;
    m.removeAnnotations(m.annotations);
    m.removeOverlays(m.overlays);
    const anns = pins.map((p) => {
      const pin = pinHtml(p);
      const a = new mapkit.Annotation(
        new mapkit.Coordinate(p.lat, p.lng),
        () => {
          const d = document.createElement("div");
          d.innerHTML = pin.html;
          d.title = p.label;
          d.addEventListener("click", (e) => {
            e.stopPropagation();
            pick.current?.(p.id);
          });
          return d;
        },
        { title: "", anchorOffset: new DOMPoint(0, pin.centre ? pin.h / 2 : 2), displayPriority: p.kind === "hospital" ? 1000 : 750, calloutEnabled: false },
      );
      return a;
    });
    m.addAnnotations(anns);
    const style = new mapkit.Style({ strokeColor: "#0f766e", lineWidth: 3, lineDash: [8, 8], strokeOpacity: 0.85 });
    m.addOverlays(lines.map((l) => new mapkit.PolylineOverlay(l.map(([la, ln]) => new mapkit.Coordinate(la, ln)), { style })));
    if (!fitted.current && anns.length) {
      m.showItems(anns, { animate: true, padding: new mapkit.Padding(70, 60, 60, 60) });
      fitted.current = true;
    }
  }, [ready, sig]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={el} className="h-full w-full" />;
}
