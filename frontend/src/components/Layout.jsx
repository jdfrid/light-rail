import { Link, NavLink } from "react-router-dom";
import { MapPin, Search, TrainFront } from "lucide-react";

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 font-bold text-rail-ink">
            <TrainFront className="w-8 h-8 text-rail-red" aria-hidden />
            <span className="text-lg">עסקים ליד הרכבת הקלה</span>
          </Link>
          <nav className="flex items-center gap-3 text-sm">
            <NavLink
              to="/search"
              className={({ isActive }) =>
                `flex items-center gap-1 px-2 py-1 rounded-md ${
                  isActive ? "bg-red-50 text-rail-red" : "text-slate-600 hover:text-rail-red"
                }`
              }
            >
              <Search className="w-4 h-4" />
              חיפוש
            </NavLink>
            <NavLink
              to="/line/red"
              className={({ isActive }) =>
                `flex items-center gap-1 px-2 py-1 rounded-md ${
                  isActive ? "bg-red-50 text-rail-red" : "text-slate-600 hover:text-rail-red"
                }`
              }
            >
              <MapPin className="w-4 h-4" />
              הקו האדום
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        <p>פלטפורמה להדגמה — נתוני דמו לפי אפיון מערכת (מרץ 2026)</p>
        <Link to="/admin" className="text-rail-red hover:underline mt-1 inline-block">
          כניסת ניהול
        </Link>
      </footer>
    </div>
  );
}
