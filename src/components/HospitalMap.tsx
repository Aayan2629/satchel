"use client";

import L from "leaflet";
import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import { VIOLET, pinSvg, type HospitalPin, type Me } from "./hospitalPins";

type Props = { pins: HospitalPin[]; me: Me; selected: string | null; onSelect: (id: string) => void };

const APPLE_TOKEN = process.env.NEXT_PUBLIC_MAPKIT_TOKEN;
const GOOGLE_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

/* push pins that sit almost on the same spot a little apart, in pixels */
function nudges(pins: HospitalPin[], me: Me) {
  const out: Record<string, [number, number]> = {};
  const placed: { lat: number; lng: number }[] = [me];
  pins.forEach((p) => {
    const hits = placed.filter((q) => Math.hypot(q.lat - p.lat, q.lng - p.lng) < 0.35).length;
    out[p.id] = hits ? [hits * 30, -hits * 6] : [0, 0];
    placed.push(p);
  });
  return out;
}

const meHtml = (me: Me) =>
  `<div class="satchel-me"><span class="satchel-me-pulse"></span><span class="satchel-me-dot" style="${me.photo ? `background-image:url('${me.photo}')` : ""}">${me.photo ? "" : me.initials}</span><span class="satchel-me-tag">You</span></div>`;

/* Apple Maps first, then Google Maps, then OpenStreetMap when no key is set */
export default function HospitalMap(props: Props) {
  if (APPLE_TOKEN) return <AppleHospitalMap {...props} token={APPLE_TOKEN} />;
  return GOOGLE_KEY ? <GoogleHospitalMap {...props} apiKey={GOOGLE_KEY} /> : <LeafletHospitalMap {...props} />;
}

/* Apple Maps through MapKit JS, used when NEXT_PUBLIC_MAPKIT_TOKEN is set */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type MK = any;
let appleLoad: Promise<MK> | null = null;

function loadApple(token: string): Promise<MK> {
  const w = window as unknown as { mapkit?: MK; __satchelMapKit?: () => void };
  if (!appleLoad) {
    appleLoad = new Promise((resolve, reject) => {
      w.__satchelMapKit = () => {
        w.mapkit.init({ authorizationCallback: (done: (t: string) => void) => done(token), language: "en-AU" });
        resolve(w.mapkit);
      };
      const s = document.createElement("script");
      s.src = "https://cdn.apple-mapkit.com/mk/5.x.x/mapkit.core.js";
      s.crossOrigin = "anonymous";
      s.async = true;
      s.dataset.callback = "__satchelMapKit";
      s.dataset.libraries = "map,annotations";
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  return appleLoad;
}

const html = (markup: string) => {
  const d = document.createElement("div");
  d.innerHTML = markup;
  return d.firstElementChild as HTMLElement;
};

function AppleHospitalMap({ pins, me, selected, onSelect, token }: Props & { token: string }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<MK>(null);
  const anns = useRef<MK[]>([]);
  const [failed, setFailed] = useState(false);
  const off = useMemo(() => nudges(pins, me), [pins, me]);

  useEffect(() => {
    let live = true;
    loadApple(token)
      .then((mapkit) => {
        if (!live || !el.current) return;
        const first = !map.current;
        if (first) {
          map.current = new mapkit.Map(el.current, { showsCompass: mapkit.FeatureVisibility.Hidden, showsMapTypeControl: false, showsZoomControl: true, showsPointsOfInterest: false, colorScheme: mapkit.Map.ColorSchemes.Light });
          map.current.addAnnotation(
            new mapkit.Annotation(new mapkit.Coordinate(me.lat, me.lng), () => html(meHtml(me)), { title: "", anchorOffset: new DOMPoint(0, 23), displayPriority: 1000, enabled: false }),
          );
        }
        anns.current.forEach((a) => map.current.removeAnnotation(a));
        anns.current = pins.map((p) => {
          const { svg } = pinSvg(p, p.id === selected);
          const [dx, dy] = off[p.id];
          const main = p.main ? `<span class="satchel-pin-main">Main</span>` : "";
          const a = new mapkit.Annotation(
            new mapkit.Coordinate(p.lat, p.lng),
            () => {
              const node = html(`<div class="satchel-pin" style="cursor:pointer">${svg}${main}</div>`);
              node.addEventListener("click", () => onSelect(p.id));
              return node;
            },
            { anchorOffset: new DOMPoint(dx, 2 + dy), displayPriority: p.id === selected ? 900 : p.kind === "urgent" ? 800 : 700, calloutEnabled: false },
          );
          return a;
        });
        map.current.addAnnotations(anns.current);
        if (first) map.current.showItems(anns.current, { padding: new mapkit.Padding(56, 48, 56, 48) });
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [token, pins, me, selected, onSelect, off]);

  useEffect(() => () => map.current?.destroy?.(), []);

  if (failed) return <LeafletHospitalMap pins={pins} me={me} selected={selected} onSelect={onSelect} />;
  return <div ref={el} className="h-full w-full" />;
}

/* Google Maps, used when NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is set */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type G = any;
let googleLoad: Promise<G> | null = null;

function loadGoogle(key: string): Promise<G> {
  const w = window as unknown as { google?: G; __satchelMaps?: () => void };
  if (w.google?.maps) return Promise.resolve(w.google);
  if (!googleLoad) {
    googleLoad = new Promise((resolve, reject) => {
      w.__satchelMaps = () => resolve(w.google);
      const s = document.createElement("script");
      s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&loading=async&callback=__satchelMaps`;
      s.async = true;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  return googleLoad;
}

const meSvg = (me: Me) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="rgba(111,82,230,.22)"/><circle cx="32" cy="32" r="19" fill="${VIOLET}" stroke="#fff" stroke-width="4"/><text x="32" y="38" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="15" fill="#fff">${me.initials}</text></svg>`;

function GoogleHospitalMap({ pins, me, selected, onSelect, apiKey }: Props & { apiKey: string }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<G>(null);
  const markers = useRef<G[]>([]);
  const [failed, setFailed] = useState(false);
  const off = useMemo(() => nudges(pins, me), [pins, me]);

  useEffect(() => {
    let live = true;
    loadGoogle(apiKey)
      .then((google) => {
        if (!live || !el.current) return;
        if (!map.current) {
          map.current = new google.maps.Map(el.current, { center: { lat: me.lat, lng: me.lng }, zoom: 6, disableDefaultUI: true, zoomControl: true, clickableIcons: false, gestureHandling: "greedy" });
          const b = new google.maps.LatLngBounds();
          pins.forEach((p) => b.extend({ lat: p.lat, lng: p.lng }));
          b.extend({ lat: me.lat, lng: me.lng });
          map.current.fitBounds(b, 48);
          new google.maps.Marker({ map: map.current, position: { lat: me.lat, lng: me.lng }, title: "You", zIndex: 5000, icon: { url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(meSvg(me))}`, anchor: new google.maps.Point(32, 32) } });
        }
        markers.current.forEach((m) => m.setMap(null));
        markers.current = pins.map((p) => {
          const { w, h, svg } = pinSvg(p, p.id === selected);
          const [dx, dy] = off[p.id];
          const m = new google.maps.Marker({
            map: map.current,
            position: { lat: p.lat, lng: p.lng },
            title: p.name,
            zIndex: p.id === selected ? 4000 : p.kind === "urgent" ? 3000 : p.kind === "request" ? 2000 : 1000,
            icon: { url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`, scaledSize: new google.maps.Size(w, h), anchor: new google.maps.Point(w / 2 - dx, h - 2 - dy) },
          });
          m.addListener("click", () => onSelect(p.id));
          return m;
        });
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [apiKey, pins, me, selected, onSelect, off]);

  if (failed) return <LeafletHospitalMap pins={pins} me={me} selected={selected} onSelect={onSelect} />;
  return <div ref={el} className="h-full w-full" />;
}

/* keyless fallback: OpenStreetMap tiles through Leaflet */

function Fit({ pins, me }: { pins: HospitalPin[]; me: Me }) {
  const map = useMap();
  useEffect(() => {
    const b = L.latLngBounds([...pins.map((p) => [p.lat, p.lng] as [number, number]), [me.lat, me.lng]]);
    map.fitBounds(b, { padding: [48, 48], maxZoom: 9 });
  }, [map, pins.length]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

function LeafletHospitalMap({ pins, me, selected, onSelect }: Props) {
  const off = useMemo(() => nudges(pins, me), [pins, me]);
  return (
    <MapContainer center={[me.lat, me.lng]} zoom={6} scrollWheelZoom className="h-full w-full" zoomControl={false} attributionControl>
      <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" attribution="&copy; OpenStreetMap contributors &copy; CARTO" maxZoom={18} />
      {pins.map((p) => {
        const active = p.id === selected;
        const { w, h, svg } = pinSvg(p, active);
        const [dx, dy] = off[p.id];
        const main = p.main ? `<span class="satchel-pin-main">Main</span>` : "";
        return (
          <Marker
            key={`${p.id}-${p.kind}-${active}`}
            position={[p.lat, p.lng]}
            title={p.name}
            zIndexOffset={active ? 4000 : p.kind === "urgent" ? 3000 : p.kind === "request" ? 2000 : 1000}
            icon={L.divIcon({ className: "", iconSize: [w, h], iconAnchor: [w / 2 - dx, h - 2 - dy], html: `<div class="satchel-pin">${svg}${main}</div>` })}
            eventHandlers={{ click: () => onSelect(p.id) }}
          />
        );
      })}
      <Marker position={[me.lat, me.lng]} icon={L.divIcon({ className: "", iconSize: [46, 46], iconAnchor: [23, 23], html: meHtml(me) })} zIndexOffset={9000} interactive={false} />
      <Fit pins={pins} me={me} />
    </MapContainer>
  );
}
