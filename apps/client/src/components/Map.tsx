import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

interface Sighting {
  lat: number;
  lng: number;
  species_code: string;
  location_name: string;
  how_many: number;
  observation_date: string;
}

const toGeoJSON = (sightings: Sighting[]) => ({
  type: "FeatureCollection" as const,
  features: sightings.map((s) => ({
    type: "Feature" as const,
    geometry: { type: "Point" as const, coordinates: [s.lng, s.lat] },
    properties: { name: s.location_name, count: s.how_many },
  })),
})

const Map = () => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const [sightings, setSightings] = useState<Sighting[]>([]);
  const [dayIndex, setDayIndex] = useState(0);
  const [dates, setDates] = useState<string[]>([]);
  const [layer, setLayer] = useState<"points" | "heat">("points");

  useEffect(() => {
    if (!mapContainer.current) return;

    const m = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center: [-95, 40],
      zoom: 3,
    });

    m.on("load", async () => {
      const res = await fetch("/api/sightings");
      const data: Sighting[] = await res.json();
      setSightings(data);

      const uniqueDates = [...new Set(data.map((s) => s.observation_date.slice(0, 10)))].sort();
      setDates(uniqueDates);
      setDayIndex(uniqueDates.length - 1);

      m.addSource("sightings", {
        type: "geojson",
        data: toGeoJSON(data)
      });

      m.addLayer({
        id: "sightings-layer",
        type: "circle",
        source: "sightings",
        paint: {
          "circle-radius": 3,
          "circle-color": '#dd7268',
          "circle-opacity": 0.3,
        },
      });

      m.addLayer({
        id: "sightings-heat",
        type: "heatmap",
        source: "sightings",
        paint: {
          "heatmap-weight": ["interpolate", ["linear"], ["coalesce", ["get", "count"], 1], 0, 0, 10, 1],
          "heatmap-intensity": 1,
          "heatmap-radius": 15,
          "heatmap-opacity": 0.8,
          "heatmap-color": [
            "interpolate", ["linear"], ["heatmap-density"],
            0, "rgba(0,0,0,0)",
            0.2, "#2c7bb6",
            0.4, "#abd9e9",
            0.6, "#ffffbf",
            0.8, "#fdae61",
            1, "#d7191c",
          ],
        },
      layout: { visibility: "none" },
      });
    });

    mapRef.current = m;
    return () => m.remove();
  }, []);


  useEffect(() => {
    const m = mapRef.current;
    if(!m || !m.getSource("sightings") || dates.length === 0) return;

    const cutoff = dates[dayIndex];
    const windowStart = dates[Math.max(0, dayIndex - 2)];
    const filtered = sightings.filter((s) => {
      const d = s.observation_date.slice(0, 10);
      return d >=windowStart && d <= cutoff;
    });

    (m.getSource("sightings") as mapboxgl.GeoJSONSource).setData(toGeoJSON(filtered));
  }, [dayIndex, sightings, dates]);

  useEffect(() => {
    const m = mapRef.current;
    if (!m || !m.getLayer("sightings-layer")) return;

    m.setLayoutProperty("sightings-layer", "visibility", layer === "points" ? "visible": "none");
    m.setLayoutProperty("sightings-heat", "visibility", layer === "heat" ? "visible" : "none");
  }, [layer]);
  

  return (
    <div style={{ position: "relative", width: "100%", height: "100vh"}}>
      <div ref={mapContainer} style={{ width: "100%", height: "100%"}} />

      {dates.length > 0 && (
        <div style={{ position: "absolute", bottom: 30, left: 20, right: 20, background: "rgba(0,0,0,0.7)", padding: 12, borderRadius: 8}}>
          <button
            onClick={() => setLayer(layer === "points" ? "heat" : "points")}
            style={{ color: "white", background: "#444", border: "none", padding: "6x 12px", borderRadius: 4, cursor: "pointer", marginBottom: 8}} 
          >
            {layer === "points" ? "Show Heatmap": "Show Points"}
          </button>
          <div style={{ color: "white", marginBottom: 4 }}>{dates[dayIndex]}</div>
          <input 
            type="range"
            min={0}
            max={dates.length - 1}
            value={dayIndex}
            onChange={(e) => setDayIndex(Number(e.target.value))}
            style={{ width: "100%" }}
          />
        </div>
      )}
    </div>
  );
};

export default Map;