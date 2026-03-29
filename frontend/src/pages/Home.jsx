import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { apiGet } from "../api.js";
import MapView from "../components/MapView.jsx";
import BusinessCard from "../components/BusinessCard.jsx";

export default function Home() {
  const [stations, setStations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    Promise.all([
      apiGet("/api/stations?line_slug=red"),
      apiGet("/api/categories"),
      apiGet("/api/businesses?line_slug=red"),
    ])
      .then(([st, cat, bus]) => {
        setStations(st);
        setCategories(cat);
        setFeatured(bus.slice(0, 4));
      })
      .catch(console.error);
  }, []);

  const center =
    stations.length > 0
      ? { lat: stations[Math.floor(stations.length / 2)].lat, lng: stations[0].lng }
      : { lat: 32.075, lng: 34.78 };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-10">
      <section className="text-center space-y-4">
        <h1 className="text-3xl md:text-4xl font-bold text-rail-ink">
          מצאו עסקים נגישים לרכבת הקלה
        </h1>
        <p className="text-slate-600 max-w-2xl mx-auto">
          חיפוש לפי תחנה, קו, קטגוריה או מילת מפתח — עם זמן הליכה משוער ומפה חיה.
        </p>
        <form
          className="max-w-xl mx-auto flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const params = new URLSearchParams();
            if (q.trim()) params.set("q", q.trim());
            window.location.href = `/search?${params.toString()}`;
          }}
        >
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="תחנה, סוג עסק או כתובת…"
            className="flex-1 rounded-lg border border-slate-300 px-4 py-3 text-right focus:ring-2 focus:ring-rail-red focus:border-transparent outline-none"
            dir="rtl"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-rail-red text-white font-semibold px-5 py-3 rounded-lg hover:bg-red-700 transition-colors"
          >
            <Search className="w-5 h-5" />
            חיפוש
          </button>
        </form>
      </section>

      <section>
        <h2 className="text-xl font-bold text-rail-ink mb-3">תחנות בולטות</h2>
        <div className="flex flex-wrap gap-2">
          {stations.slice(0, 8).map((s) => (
            <Link
              key={s.id}
              to={`/station/${s.slug}`}
              className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-sm hover:border-rail-red hover:text-rail-red"
            >
              {s.name}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold text-rail-ink mb-3">קטגוריות</h2>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link
              key={c.id}
              to={`/search?category_id=${c.id}`}
              className="px-3 py-1.5 rounded-full bg-slate-100 text-sm hover:bg-red-50 hover:text-rail-red"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold text-rail-ink mb-3">מפת תחנות ועסקים (דמו)</h2>
        <MapView
          center={center}
          zoom={12}
          stations={stations}
          businesses={featured}
          height="380px"
        />
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-rail-ink">עסקים מומלצים ליד הקו</h2>
          <Link to="/search?line_slug=red" className="text-rail-red text-sm font-medium hover:underline">
            כל התוצאות
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {featured.map((b) => (
            <BusinessCard key={b.id} b={b} />
          ))}
        </div>
      </section>
    </div>
  );
}
