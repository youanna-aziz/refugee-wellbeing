import { useState, useEffect, useRef } from "react";

const CITY_MAP: Record<string, string[]> = {
  Egypt: ["Cairo", "Alexandria", "Giza", "Luxor"],
  Germany: ["Berlin", "Munich", "Hamburg", "Frankfurt", "Cologne"],
  Turkey: ["Istanbul", "Ankara", "Izmir", "Antalya"],
  Jordan: ["Amman", "Zarqa", "Irbid", "Aqaba"],
  Lebanon: ["Beirut", "Tripoli", "Sidon"],
  France: ["Paris", "Lyon", "Marseille", "Nice"],
  UK: ["London", "Manchester", "Birmingham", "Glasgow"],
  Netherlands: ["Amsterdam", "Rotterdam", "The Hague", "Utrecht"],
  Sweden: ["Stockholm", "Gothenburg", "Malmö"],
  Canada: ["Toronto", "Montreal", "Vancouver", "Ottawa"],
  USA: ["New York", "Los Angeles", "Chicago", "Houston"],
};

interface Hotel {
  name: string;
  lat: number;
  lng: number;
  rating?: number;
  price?: number;
  place_id?: string;
}

async function geocodeCity(city: string): Promise<{ lat: number; lon: number }> {
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}&limit=1`;
    const res = await fetch(url, { headers: { "User-Agent": "RefugeeWellbeingHub/1.0" } });
    const data = await res.json();
    if (data?.[0]) return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
  } catch {}
  return { lat: 30.0444, lon: 31.2357 };
}

async function fetchOverpassHotels(lat: number, lon: number): Promise<Hotel[]> {
  try {
    const q = `[out:json][timeout:10];(node["tourism"="hotel"](around:5000,${lat},${lon}););out 20;`;
    const res = await fetch("https://overpass-api.de/api/interpreter", { method: "POST", body: q });
    const data = await res.json();
    return (data.elements || []).map((el: { tags: { name?: string }; lat: number; lon: number }) => ({
      name: el.tags?.name || "Hotel", lat: el.lat, lng: el.lon,
    }));
  } catch { return []; }
}

export default function HotelsPage() {
  const [country, setCountry] = useState("Egypt");
  const [city, setCity] = useState("Cairo");
  const [customCity, setCustomCity] = useState("");
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<unknown>(null);

  const cities = CITY_MAP[country] || ["Enter city manually"];

  useEffect(() => { setCity(cities[0]); }, [country]);

  useEffect(() => {
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css"; link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }
    if (!(window as unknown as Record<string, unknown>).L) {
      const script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.onload = () => setMapLoaded(true);
      document.body.appendChild(script);
    } else { setMapLoaded(true); }
  }, []);

  async function searchHotels() {
    const searchCity = customCity.trim() || city;
    setLoading(true);
    const { lat, lon } = await geocodeCity(`${searchCity}, ${country}`);
    const found = await fetchOverpassHotels(lat, lon);
    setHotels(found);
    setLoading(false);

    if (!mapRef.current || !mapLoaded) return;
    const L = (window as unknown as Record<string, unknown>).L as {
      map: (el: HTMLElement, opts?: unknown) => unknown;
      tileLayer: (url: string, opts?: unknown) => { addTo: (m: unknown) => void };
      marker: (coords: [number, number], opts?: unknown) => {
        addTo: (m: unknown) => { bindPopup: (html: string) => { openPopup: () => void } };
      };
      divIcon: (opts: unknown) => unknown;
    };
    if (leafletMap.current) { (leafletMap.current as { remove: () => void }).remove(); leafletMap.current = null; }
    leafletMap.current = L.map(mapRef.current, { center: [lat, lon], zoom: 13 } as unknown) as unknown;
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap" }).addTo(leafletMap.current);
    L.marker([lat, lon]).addTo(leafletMap.current).bindPopup(`📍 ${searchCity}`).openPopup();
    found.forEach(h => {
      L.marker([h.lat, h.lng], {
        icon: L.divIcon({
          className: "",
          html: '<div style="background:#1e3a5f;border:2px solid #4A90C4;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:14px">🏨</div>',
          iconSize: [28, 28], iconAnchor: [14, 14],
        }),
      }).addTo(leafletMap.current).bindPopup(`<b>${h.name}</b>${h.rating ? `<br>⭐ ${h.rating}` : ""}`);
    });
  }

  return (
    <div>
      <div className="panel-title">Find Affordable Hotels</div>
      <div className="panel-sub">Search for budget-friendly accommodation near you</div>

      <div className="rw-card">
        <div className="form-row-2">
          <div className="rw-field">
            <label className="rw-label">Country</label>
            <select value={country} onChange={e => setCountry(e.target.value)} className="rw-select">
              {Object.keys(CITY_MAP).map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="rw-field">
            <label className="rw-label">City</label>
            <select value={city} onChange={e => setCity(e.target.value)} className="rw-select">
              {cities.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div className="rw-field">
          <label className="rw-label">Custom City (optional)</label>
          <input value={customCity} onChange={e => setCustomCity(e.target.value)}
            placeholder="Type any city…" className="rw-input" />
        </div>
        <button className="btn-gold" onClick={searchHotels} disabled={loading}>
          {loading ? "Searching…" : "Search Hotels"}
        </button>
      </div>

      <div ref={mapRef}
        style={{
          height: "350px", border: "0.5px solid var(--border)",
          marginBottom: "1rem",
          display: hotels.length || loading ? "block" : "none"
        }}
      />

      {hotels.length > 0 && (
        <div className="rw-card">
          <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.1rem", marginBottom: "0.8rem", color: "var(--text)" }}>
            Found {hotels.length} hotels
          </div>
          {hotels.map((h, i) => (
            <div key={i} className="hotel-list-item">
              <div className="hotel-name-txt">🏨 {h.name}</div>
              {h.rating && <div className="hotel-rating-txt">⭐ {h.rating}</div>}
              {h.place_id && (
                <a href={`https://www.google.com/maps/place/?q=place_id:${h.place_id}`}
                  target="_blank" rel="noreferrer" className="btn-ghost"
                  style={{ fontSize: "0.7rem", padding: "0.3rem 0.75rem" }}>
                  Map
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="rw-card">
        <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.1rem", marginBottom: "0.8rem", color: "var(--text)" }}>
          Emergency Shelters & Resources
        </div>
        {[
          { title: "UNHCR Emergency Helpline", sub: "unhcr.org/emergency — 24/7 support" },
          { title: "IOM Migration Services", sub: "iom.int — shelter and relocation assistance" },
          { title: "IRC (International Rescue Committee)", sub: "rescue.org — emergency aid and housing" },
        ].map((r, i) => (
          <div key={i} className="resource-item-block">
            <div className="resource-title-txt">{r.title}</div>
            <div className="resource-sub-txt">{r.sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
