import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ExternalLink, Footprints, MapPin, Phone } from "lucide-react";
import { apiGet } from "../api.js";
import MapView from "../components/MapView.jsx";

export default function BusinessPage() {
  const { slug } = useParams();
  const [b, setB] = useState(null);
  const [err, setErr] = useState(null);

  useEffect(() => {
    apiGet(`/api/businesses/${slug}`)
      .then(setB)
      .catch((e) => setErr(String(e)));
  }, [slug]);

  if (err) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center text-red-700">
        {err}
      </div>
    );
  }
  if (!b) {
    return <div className="max-w-3xl mx-auto px-4 py-12 text-center">טוען…</div>;
  }

  const stationsForMap = []; // optional: load station coords by slug if needed
  const navUrl = `https://www.openstreetmap.org/directions?from=&to=${b.lat}%2C${b.lng}`;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <nav className="text-sm text-slate-500">
        <Link to="/" className="hover:text-rail-red">
          דף הבית
        </Link>
        <span className="mx-2">/</span>
        <Link to="/search" className="hover:text-rail-red">
          חיפוש
        </Link>
        <span className="mx-2">/</span>
        <span className="text-rail-ink">{b.name}</span>
      </nav>

      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-3xl font-bold text-rail-ink">{b.name}</h1>
          {b.is_sponsored && (
            <span className="text-xs font-medium text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200">
              עסק ממומן — שקיפות פרסומית
            </span>
          )}
        </div>
        <p className="text-slate-600">{b.category?.name}</p>
      </header>

      <div className="rounded-xl bg-slate-100 border border-slate-200 p-4 space-y-2 text-sm">
        {b.address && (
          <p className="flex items-start gap-2">
            <MapPin className="w-4 h-4 mt-0.5 text-rail-red shrink-0" />
            <span>{b.address}</span>
          </p>
        )}
        {b.nearest && (
          <p className="flex items-center gap-2">
            <Footprints className="w-4 h-4 text-rail-red" />
            תחנה קרובה: {b.nearest.station_name} — כ־{b.nearest.walk_minutes} דק׳ הליכה (
            {b.nearest.distance_m} מ׳)
          </p>
        )}
        {b.phone && (
          <p className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-rail-red" />
            <a href={`tel:${b.phone}`} className="text-rail-red font-medium hover:underline">
              {b.phone}
            </a>
          </p>
        )}
        {b.website && (
          <p>
            <a
              href={b.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-rail-red font-medium hover:underline"
            >
              אתר העסק
              <ExternalLink className="w-3 h-3" />
            </a>
          </p>
        )}
        <a
          href={navUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block mt-2 bg-rail-red text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-red-700"
        >
          ניווט למיקום
        </a>
      </div>

      <section>
        <h2 className="text-lg font-bold text-rail-ink mb-2">תיאור</h2>
        <p className="text-slate-700 whitespace-pre-line">{b.description_full || b.description_short}</p>
      </section>

      {b.stations?.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-rail-ink mb-2">תחנות סמוכות</h2>
          <ul className="space-y-1">
            {b.stations.map((s) => (
              <li key={s.station_id}>
                <Link to={`/station/${s.station_slug}`} className="text-rail-red hover:underline">
                  {s.station_name}
                </Link>
                <span className="text-slate-600 mr-2">
                  — {s.walk_minutes} דק׳ הליכה ({s.distance_m} מ׳)
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="text-lg font-bold text-rail-ink mb-2">מפה</h2>
        <MapView
          center={{ lat: b.lat, lng: b.lng }}
          zoom={16}
          stations={stationsForMap}
          businesses={[b]}
          height="280px"
        />
      </section>
    </div>
  );
}
