"use client";

import { useEffect, useRef } from "react";
import type { MapPin } from "./DoctorMap";

// Apple Maps through MapKit JS. Needs NEXT_PUBLIC_MAPKIT_TOKEN, otherwise onFail runs
/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    mapkit?: any;
  }
}

const SRC = "https://cdn.apple-mapkit.com/mk/5.x.x/mapkit.js";
let loading: Promise<any> | null = null;

function loadMapKit(token: string) {
  if (loading) return loading;
  loading = new Promise((resolve, reject) => {
    const done = () => {
      const mk = window.mapkit;
      if (!mk) return reject(new Error("MapKit missing"));
      mk.init({ authorizationCallback: (cb: (t: string) => void) => cb(token) });
      resolve(mk);
    };
    if (window.mapkit) return done();
    const el = document.createElement("script");
    el.src = SRC;
    el.crossOrigin = "anonymous";
    el.onload = done;
    el.onerror = () => reject(new Error("MapKit failed to load"));
    document.head.appendChild(el);
  });
  return loading;
}

export default function AppleMap({ pins, onSelect, onFail }: { pins: MapPin[]; onSelect?: (id: string) => void; onFail: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const token = process.env.NEXT_PUBLIC_MAPKIT_TOKEN;
    if (!token) {
      onFail();
      return;
    }
    let map: any;
    let gone = false;
    const timer = setTimeout(() => !map && onFail(), 8000);
    loadMapKit(token)
      .then((mk) => {
        if (gone || !ref.current) return;
        map = new mk.Map(ref.current, { colorScheme: mk.Map.ColorSchemes.Light, showsCompass: mk.FeatureVisibility.Hidden });
        const marks = pins.map((p) => {
          const a = new mk.MarkerAnnotation(new mk.Coordinate(p.lat, p.lng), {
            title: p.label,
            color: p.kind === "doctor" ? "#6F52E6" : p.minor ? "#A78BFA" : "#1B1626",
            glyphText: p.kind === "doctor" ? "You" : "",
          });
          a.data = { id: p.id };
          return a;
        });
        map.showItems(marks, { padding: new mk.Padding(40, 40, 40, 40) });
        map.addEventListener("select", (e: any) => e.annotation?.data?.id && onSelect?.(e.annotation.data.id));
      })
      .catch(() => onFail());
    return () => {
      gone = true;
      clearTimeout(timer);
      map?.destroy();
    };
  }, [pins.length]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={ref} className="h-full w-full" />;
}
