import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiGet } from "../api.js";
import MapView from "../components/MapView.jsx";

export default function LinePage() {
  const { slug } = useParams();
  const [line, setLine] = useState(null);
  const [stations, setStations] = useState([]);

  useEffect(() => {
    apiGet("/api/lines")
      .then((lines) => {
        const ln = lines.find((l) => l.slug === slug);
        setLine(ln || null);
      })
      .catch(console.error);
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    apiGet(`/api/stations?line_slug=${slug}`).then(setStations).catch(console.error);
  }, [slug]);

  if (!line && stations.length === 0) {
    return <div className="max-w-3xl mx-auto px-4 py-12 text-center">טוען…</div>;
  }

  const displayLine = line || { name: slug, color_hex: "#E42313" };
  const center =
    stations.length > 0
      ? {
          lat: stations[Math.floor(stations.length / 2)].lat,
          lng: stations[Math.floor(stations.length / 2)].lng,
        }
      : { lat: 32.08, lng: 34.79 };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <nav className="text-sm text-slate-500">
        <Link to="/" className="hover:text-rail-red">
          דף הבית
        </Link>
        <span className="mx-2">/</span>
        <span className="text-rail-ink">{displayLine.name}</span>
      </nav>

      <header className="flex items-center gap-3">
        <span
          className="w-4 h-10 rounded-full shrink-0"
          style={{ backgroundColor: displayLine.color_hex || "#E42313" }}
          aria-hidden
        />
        <div>
          <h1 className="text-3xl font-bold text-rail-ink">{displayLine.name}</h1>
          <p className="text-slate-600 mt-1">
            {stations.length} תחנות פעילות בדמו — עסקים לפי תחנה לאורך המסלול
          </p>
        </div>
      </header>

      <MapView center={center} zoom={12} stations={stations} businesses={[]} height="360px" />

      <section>
        <h2 className="text-xl font-bold text-rail-ink mb-3">תחנות על הקו</h2>
        <ol className="grid gap-2 sm:grid-cols-2">
          {stations.map((s) => (
            <li key={s.id}>
              <Link
                to={`/station/${s.slug}`}
                className="block rounded-lg border border-slate-200 bg-white px-4 py-3 hover:border-rail-red hover:text-rail-red"
              >
                {s.name}
              </Link>
            </li>
          ))}
        </ol>
        <p className="mt-4">
          <Link
            to={`/search?line_slug=${slug}`}
            className="text-rail-red font-medium hover:underline"
          >
            חיפוש עסקים לאורך הקו
          </Link>
        </p>
      </section>
    </div>
  );
}
