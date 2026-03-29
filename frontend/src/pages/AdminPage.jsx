import { useState } from "react";
import { Link } from "react-router-dom";
import { apiPost } from "../api.js";

const LS_KEY = "light_rail_admin_token";

export default function AdminPage() {
  const [token, setToken] = useState(() => localStorage.getItem(LS_KEY) || "");
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({
    name: "",
    slug: "",
    description_short: "",
    lat: "32.08",
    lng: "34.78",
    category_id: "1",
    is_published: true,
  });

  function saveToken() {
    localStorage.setItem(LS_KEY, token);
    setMsg("האסימון נשמר בדפדפן");
  }

  async function submit(e) {
    e.preventDefault();
    setMsg("");
    try {
      const body = {
        name: form.name,
        slug: form.slug,
        description_short: form.description_short || null,
        lat: parseFloat(form.lat),
        lng: parseFloat(form.lng),
        category_id: parseInt(form.category_id, 10),
        is_published: form.is_published,
        is_sponsored: false,
        is_accessible: false,
        open_now: true,
      };
      const r = await apiPost("/api/admin/businesses", body, token);
      setMsg(`נוצר עסק #${r.id} — ${r.slug}`);
      setForm((f) => ({ ...f, name: "", slug: "", description_short: "" }));
    } catch (err) {
      setMsg(String(err.message || err));
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-10 space-y-6">
      <Link to="/" className="text-sm text-rail-red hover:underline">
        חזרה לאתר
      </Link>
      <h1 className="text-2xl font-bold text-rail-ink">ניהול — הוספת עסק (דמו)</h1>
      <p className="text-sm text-slate-600">
        לפי אפיון המערכת האחורית: יצירת עסק דורשת אסימון Bearer. ברירת המחדל בשרת:{" "}
        <code className="bg-slate-100 px-1 rounded">dev-admin-change-me</code>
      </p>
      <div className="space-y-2">
        <label className="block text-sm font-medium">אסימון ניהול</label>
        <input
          type="password"
          className="w-full border border-slate-300 rounded-lg px-3 py-2"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          dir="ltr"
        />
        <button
          type="button"
          onClick={saveToken}
          className="text-sm text-rail-red font-medium hover:underline"
        >
          שמירה בדפדפן
        </button>
      </div>
      <form onSubmit={submit} className="space-y-4 border border-slate-200 rounded-xl p-4 bg-white">
        <div>
          <label className="block text-sm font-medium mb-1">שם עסק</label>
          <input
            required
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">מזהה URL (slug, באנגלית)</label>
          <input
            required
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            dir="ltr"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">תיאור קצר</label>
          <textarea
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            rows={2}
            value={form.description_short}
            onChange={(e) => setForm({ ...form, description_short: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-sm font-medium mb-1">קו רוחב</label>
            <input
              required
              className="w-full border border-slate-300 rounded-lg px-3 py-2"
              dir="ltr"
              value={form.lat}
              onChange={(e) => setForm({ ...form, lat: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">קו אורך</label>
            <input
              required
              className="w-full border border-slate-300 rounded-lg px-3 py-2"
              dir="ltr"
              value={form.lng}
              onChange={(e) => setForm({ ...form, lng: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">מזהה קטגוריה</label>
          <input
            type="number"
            min={1}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            dir="ltr"
            value={form.category_id}
            onChange={(e) => setForm({ ...form, category_id: e.target.value })}
          />
        </div>
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={form.is_published}
            onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
          />
          פרסום מיידי
        </label>
        <button
          type="submit"
          className="w-full bg-rail-red text-white font-semibold py-2.5 rounded-lg hover:bg-red-700"
        >
          צור עסק
        </button>
      </form>
      {msg && <p className="text-sm text-slate-800 bg-slate-100 p-3 rounded-lg">{msg}</p>}
    </div>
  );
}
