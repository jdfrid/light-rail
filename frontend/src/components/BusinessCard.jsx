import { Link } from "react-router-dom";
import { Footprints, Star } from "lucide-react";

export default function BusinessCard({ b }) {
  return (
    <article className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start gap-2">
        <div>
          <Link
            to={`/business/${b.slug}`}
            className="text-lg font-semibold text-rail-ink hover:text-rail-red"
          >
            {b.name}
          </Link>
          {b.is_sponsored && (
            <span className="mr-2 inline-flex items-center gap-0.5 text-xs font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              <Star className="w-3 h-3" />
              ממומן
            </span>
          )}
          <p className="text-slate-600 text-sm mt-1 line-clamp-2">{b.description_short}</p>
        </div>
        <span className="text-xs text-slate-500 whitespace-nowrap">{b.category?.name}</span>
      </div>
      {b.nearest && (
        <p className="mt-2 flex items-center gap-1 text-sm text-slate-700">
          <Footprints className="w-4 h-4 text-rail-red shrink-0" />
          כ־{b.nearest.walk_minutes} דק׳ הליכה מתחנת {b.nearest.station_name}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          to={`/business/${b.slug}`}
          className="text-sm font-medium text-rail-red hover:underline"
        >
          פרטים מלאים
        </Link>
        {b.open_now ? (
          <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">פתוח עכשיו</span>
        ) : (
          <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">סגור כעת</span>
        )}
        {b.is_accessible && (
          <span className="text-xs text-blue-700 bg-blue-50 px-2 py-0.5 rounded">נגישות</span>
        )}
      </div>
    </article>
  );
}
