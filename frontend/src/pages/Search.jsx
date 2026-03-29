import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiGet } from "../api.js";
import BusinessCard from "../components/BusinessCard.jsx";
import MapView from "../components/MapView.jsx";

export default function Search() {
  const [params] = useSearchParams();
  const q = params.get("q") || "";
  const stationSlug = params.get("station") || "";
  const lineSlug = params.get("line_slug") || "";
  const categoryId = params.get("category_id") || "";
  const openOnly = params.get("open_now") === "1";

  const [stations, setStations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [results, setResults] = useState([]);
  const [sort, setSort] = useState("relevance");
  const [view, setView] = useState("split");

  const queryString = useMemo(() => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (stationSlug) p.set("station_slug", stationSlug);
    if (lineSlug) p.set("line_slug", lineSlug);
    if (categoryId) p.set("category_id", categoryId);
    if (openOnly) p.set("open_now", "true");
    p.set("sort", stationSlug ? "walk" : sort);
    return p.toString();
  }, [q, stationSlug, lineSlug, categoryId, openOnly, sort]);

  useEffect(() => {
    apiGet("/api/stations?line_slug=red").then(setStations).catch(console.error);
    apiGet("/api/categories").then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    apiGet(`/api/businesses?${queryString}`)
      .then(setResults)
      .catch(console.error);
  }, [queryString]);

  const center =
    results[0] != null
      ? { lat: results[0].lat, lng: results[0].lng }
      : { lat: 32.075, lng: 34.78 };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <nav className="text-sm text-slate-500">
        <Link to="/" className="hover:text-rail-red">
          דף הבית
        </Link>
        <span className="mx-2">/</span>
        <span className="text-rail-ink">תוצאות חיפוש</span>
      </nav>

      <h1 className="text-2xl font-bold text-rail-ink">תוצאות חיפוש</h1>
      <p className="text-slate-600">
        נמצאו <strong>{results.length}</strong> עסקים
        {q && (
          <>
            {" "}
            עבור «<span dir="auto">{q}</span>»
          </>
        )}
      </p>

      <div className="flex flex-wrap gap-3 items-center">
        <label className="text-sm text-slate-600">
          תחנה:
          <select
            className="mr-2 rounded border border-slate-300 px-2 py-1"
            value={stationSlug}
            onChange={(e) => {
              const n = new URLSearchParams(params);
              if (e.target.value) n.set("station", e.target.value);
              else n.delete("station");
              window.location.search = n.toString();
            }}
          >
            <option value="">הכל</option>
            {stations.map((s) => (
              <option key={s.id} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-slate-600">
          קטגוריה:
          <select
            className="mr-2 rounded border border-slate-300 px-2 py-1"
            value={categoryId}
            onChange={(e) => {
              const n = new URLSearchParams(params);
              if (e.target.value) n.set("category_id", e.target.value);
              else n.delete("category_id");
              window.location.search = n.toString();
            }}
          >
            <option value="">הכל</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={openOnly}
            onChange={() => {
              const n = new URLSearchParams(params);
              if (openOnly) n.delete("open_now");
              else n.set("open_now", "1");
              window.location.search = n.toString();
            }}
          />
          פתוח עכשיו
        </label>
        <label className="text-sm text-slate-600">
          מיון:
          <select
            className="mr-2 rounded border border-slate-300 px-2 py-1"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="relevance">רלוונטיות</option>
            <option value="sponsored">מומלצים</option>
            {stationSlug && <option value="walk">זמן הליכה</option>}
          </select>
        </label>
        <div className="flex rounded border border-slate-300 overflow-hidden text-sm">
          <button
            type="button"
            className={`px-3 py-1 ${view === "list" ? "bg-rail-red text-white" : "bg-white"}`}
            onClick={() => setView("list")}
          >
            רשימה
          </button>
          <button
            type="button"
            className={`px-3 py-1 ${view === "map" ? "bg-rail-red text-white" : "bg-white"}`}
            onClick={() => setView("map")}
          >
            מפה
          </button>
          <button
            type="button"
            className={`px-3 py-1 ${view === "split" ? "bg-rail-red text-white" : "bg-white"}`}
            onClick={() => setView("split")}
          >
            משולב
          </button>
        </div>
      </div>

      {results.length === 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
          <p className="font-medium">אין תוצאות — נסו להרחיב חיפוש.</p>
          <ul className="list-disc list-inside mt-2 text-sm">
            <li>בחירת תחנה אחרת או הסרת מסננים</li>
            <li>
              <Link to="/line/red" className="underline">
                גילוי לפי קו
              </Link>
            </li>
          </ul>
        </div>
      )}

      <div
        className={
          view === "split" ? "grid gap-6 lg:grid-cols-2" : view === "map" ? "" : "space-y-4"
        }
      >
        {(view === "list" || view === "split") && (
          <div className="space-y-4">
            {results.map((b) => (
              <BusinessCard key={b.id} b={b} />
            ))}
          </div>
        )}
        {(view === "map" || view === "split") && results.length > 0 && (
          <MapView
            center={center}
            zoom={14}
            stations={stations}
            businesses={results}
            height={view === "map" ? "480px" : "420px"}
          />
        )}
      </div>
    </div>
  );
}
