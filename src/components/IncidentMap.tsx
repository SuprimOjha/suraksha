import { useEffect, useRef } from "react";
import maplibregl, { setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";

type Coordinate = [number, number];
type Props = { origin: Coordinate; current?: Coordinate; trail?: Coordinate[] };

export default function IncidentMap({ origin, current, trail = [] }: Props) {
  const container = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const originRef = useRef(origin);
  const currentRef = useRef(current);
  const trailRef = useRef(trail);

  useEffect(() => {
    setWorkerUrl(workerUrl);
    if (!container.current || mapRef.current) return;
    const map = new maplibregl.Map({
      container: container.current,
      style: "https://tiles.openfreemap.org/styles/bright",
      center: origin,
      zoom: 15,
      attributionControl: true,
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), "top-right");
    map.on("load", () => {
      map.addSource("incident-route", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      map.addLayer({ id: "incident-route-line", type: "line", source: "incident-route", filter: ["==", ["geometry-type"], "LineString"], paint: { "line-color": "#d9485f", "line-width": 4, "line-opacity": 0.85 } });
      map.addLayer({ id: "incident-points", type: "circle", source: "incident-route", filter: ["==", ["geometry-type"], "Point"], paint: { "circle-radius": 8, "circle-color": ["match", ["get", "kind"], "origin", "#d9485f", "current", "#15966a", "#5365d8"], "circle-stroke-width": 2, "circle-stroke-color": "#ffffff" } });
      update();
    });
    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  function update() {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded() || !map.getSource("incident-route")) return;
    const coords = [...trailRef.current];
    if (!coords.length || coords[0][0] !== originRef.current[0] || coords[0][1] !== originRef.current[1]) coords.unshift(originRef.current);
    if (currentRef.current && (coords.at(-1)?.[0] !== currentRef.current[0] || coords.at(-1)?.[1] !== currentRef.current[1])) coords.push(currentRef.current);
    const features: GeoJSON.Feature[] = [
      { type: "Feature", properties: { kind: "origin" }, geometry: { type: "Point", coordinates: originRef.current } },
      ...(currentRef.current ? [{ type: "Feature" as const, properties: { kind: "current" }, geometry: { type: "Point" as const, coordinates: currentRef.current } }] : []),
      ...(coords.length > 1 ? [{ type: "Feature" as const, properties: {}, geometry: { type: "LineString" as const, coordinates: coords } }] : []),
    ];
    (map.getSource("incident-route") as maplibregl.GeoJSONSource).setData({ type: "FeatureCollection", features });
    const bounds = new maplibregl.LngLatBounds(originRef.current, originRef.current);
    coords.forEach(point => bounds.extend(point));
    if (currentRef.current) bounds.extend(currentRef.current);
    map.fitBounds(bounds, { padding: 55, maxZoom: 16, duration: 500 });
  }

  useEffect(() => {
    originRef.current = origin; currentRef.current = current; trailRef.current = trail;
    const map = mapRef.current;
    if (map?.isStyleLoaded()) update();
    else map?.once("load", update);
  }, [origin[0], origin[1], current?.[0], current?.[1], JSON.stringify(trail)]);

  return <div className="suraksha-incident-map" ref={container} aria-label="Map showing SOS origin and latest GPS position" />;
}
