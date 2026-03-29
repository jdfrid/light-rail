import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiGet } from "../api.js";
import BusinessCard from "../components/BusinessCard.jsx";
import MapView from "../components/MapView.jsx";

export default function StationPage() {
  const { slug } = useParams();
  const [station, setStation] = useState(null);
  const [businesses, setBusinesses] = useState([]);
  const [err, setErr] = useState(null);

  useEffect(() => {
    apiGet(`/api/stations/${slug}`)
      .then(setStation)
      .catch(() => setErr("תחנה לא נמצאה"));
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    apiGet(`/api/stations/${slug}/businesses?sort=walk`)
      .then(setBusinesses)
      .catch(console.error);
  }, [slug]);

  if (err) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center text-red-700">{err}</div>
    );
  }
  if (!station) {
    return <div className="max-w-3xl mx-auto px-4 py-12 text-center">טוען…</div>;
  }

  const stationsOnMap = [station];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <nav className="text-sm text-slate-500">
        <Link to="/" className="hover:text-rail-red">
          דף הבית
        </Link>
        <span className="mx-2">/</span>
        {station.line && (
          <>
            <Link to={`/line/${station.line.slug}`} className="hover:text-rail-red">
              {station.line.name}
            </Link>
            <span className="mx-2">/</span>
          </>
        )}
        <span className="text-rail-ink">{station.name}</span>
      </nav>

      <header>
        <h1 className="text-3xl font-bold text-rail-ink">תחנת {station.name}</h1>
        {station.description && <p className="text-slate-600 mt-2">{station.description}</p>}
      </header>

      <MapView
        center={{ lat: station.lat, lng: station.lng }}
        zoom={15}
        stations={stationsOnMap}
        businesses={businesses}
        height="340px"
      />

      <section>
        <h2 className="text-xl font-bold text-rail-ink mb-4">עסקים ליד התחנה</h2>
        {businesses.length === 0 ? (
          <p className="text-slate-600">אין עסקים רשומים ברדיוס הדמו לתחנה זו.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {businesses.map((b) => (
              <BusinessCard key={b.id} b={b} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
