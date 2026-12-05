import type { StyleSpecification } from "maplibre-gl";

/* OpenFreeMap's free Liberty vector style, recoloured to the Satchel palette */
const BASE_STYLE = "https://tiles.openfreemap.org/styles/liberty";

const THEME: Record<string, Record<string, unknown>> = {
  background: { "background-color": "#f7f3fc" },
  natural_earth: { "raster-opacity": ["interpolate", ["linear"], ["zoom"], 0, 0.45, 6, 0.2] },
  landuse_residential: { "fill-color": "#ece5f6" },
  park: { "fill-color": "#d6eac6" },
  landcover_grass: { "fill-color": "#d3e8c2" },
  landcover_wood: { "fill-color": "hsla(105,42%,68%,0.55)" },
  landcover_sand: { "fill-color": "#f8eedc" },
  water: { "fill-color": "#a7cdf2" },
  waterway_river: { "line-color": "#8fc0ee" },
  waterway_other: { "line-color": "#8fc0ee" },
  waterway_tunnel: { "line-color": "#8fc0ee" },
  waterway_line_label: { "text-color": "#3d74b3" },
  water_name_point_label: { "text-color": "#3d74b3" },
  water_name_line_label: { "text-color": "#3d74b3" },
  road_motorway: { "line-color": "#ffd9bf" },
  road_motorway_casing: { "line-color": "#eab894" },
  road_trunk_primary: { "line-color": "#fff4e6" },
  road_trunk_primary_casing: { "line-color": "#e5d3c2" },
  road_secondary_tertiary: { "line-color": "#ffffff" },
  road_secondary_tertiary_casing: { "line-color": "#e2d8ec" },
  boundary_2: { "line-color": "#8a78c4" },
  boundary_3: { "line-color": "#b9aad9" },
  label_state: { "text-color": "#5238c4" },
  label_city: { "text-color": "#1b1626" },
  label_city_capital: { "text-color": "#1b1626" },
  label_town: { "text-color": "#2c2440" },
  label_village: { "text-color": "#4f4862" },
  label_other: { "text-color": "#4f4862" },
};

/* road number shields add clutter at the zooms the app uses */
const HIDDEN = ["highway-shield-non-us", "highway-shield-us-interstate", "road_shield_us"];

export async function loadSatchelMapStyle(): Promise<StyleSpecification> {
  const res = await fetch(BASE_STYLE);
  if (!res.ok) throw new Error(`Map style failed to load: ${res.status}`);
  const style = (await res.json()) as StyleSpecification;
  style.layers = style.layers.map((layer) => {
    if (HIDDEN.includes(layer.id)) return { ...layer, layout: { ...layer.layout, visibility: "none" } } as typeof layer;
    const paint = THEME[layer.id];
    return paint ? ({ ...layer, paint: { ...("paint" in layer ? layer.paint : {}), ...paint } } as typeof layer) : layer;
  });
  return style;
}
