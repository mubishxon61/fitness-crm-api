import { useState, useMemo, useEffect } from "react";
import AppLayout from "../layouts/AppLayout";
import { getVisits } from "../api/visits.js";
import { formatDate, formatTime, formatDuration, initials } from "../utils/format";

export default function VisitsPage() {
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getVisits()
      .then((data) => { if (!cancelled) { setVisits(data); setError(""); } })
      .catch((e) => { if (!cancelled) setError(e.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() => {
    let list = visits;
    if (dateFilter) {
      list = list.filter((v) => (v.checkInAt || v.check_in_at || "").slice(0, 10) === dateFilter);
    }
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter((v) => (v.clientName || v.client_name || "").toLowerCase().includes(q));
    }
    return list;
  }, [visits, search, dateFilter]);

  return (
    <AppLayout>
      <div className="mb-7">
        <h1 className="text-2xl font-bold tracking-tight">Tashriflar tarixi</h1>
        <p className="text-bone-300/60 text-sm mt-1">Mijozlarning zalga kirish va chiqish vaqtlari arxivi</p>
      </div>

      {error && (
        <div className="mb-5 text-sm text-live-red bg-live-redBg/50 border border-live-red/20 rounded-xl px-4 py-3">
          API xatosi: {error}
        </div>
      )}

      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-bone-300/40" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Mijoz ismi bo'yicha qidirish..."
            className="input-field pl-10"
          />
        </div>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="input-field w-auto font-mono"
        />
        {dateFilter && (
          <button onClick={() => setDateFilter("")} className="btn-ghost text-sm py-2.5">
            Tozalash
          </button>
        )}
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="text-center py-16 text-bone-300/40 text-sm">Yuklanmoqda...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-bone-300/50 text-xs uppercase tracking-wider border-b border-white/5">
                  <th className="px-5 py-3.5 font-semibold">Mijoz</th>
                  <th className="px-5 py-3.5 font-semibold">Sana</th>
                  <th className="px-5 py-3.5 font-semibold">Kirdi</th>
                  <th className="px-5 py-3.5 font-semibold">Chiqdi</th>
                  <th className="px-5 py-3.5 font-semibold">Davomiyligi</th>
                  <th className="px-5 py-3.5 font-semibold">Holat</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((v) => {
                  const checkIn = v.checkInAt || v.check_in_at;
                  const checkOut = v.checkOutAt || v.check_out_at;
                  const name = v.clientName || v.client_name || "Noma'lum";
                  return (
                    <tr key={v.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-ink-600 border border-white/10 flex items-center justify-center text-xs font-semibold shrink-0">
                            {initials(name)}
                          </div>
                          <span className="font-medium">{name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-bone-300/70 font-mono">{formatDate(checkIn)}</td>
                      <td className="px-5 py-3.5 font-mono text-live-green">{formatTime(checkIn)}</td>
                      <td className="px-5 py-3.5 font-mono text-bone-200">{checkOut ? formatTime(checkOut) : "—"}</td>
                      <td className="px-5 py-3.5 text-bone-300/70 font-mono">{formatDuration(checkIn, checkOut)}</td>
                      <td className="px-5 py-3.5">
                        {checkOut ? (
                          <span className="badge bg-ink-600 text-bone-300/70">Yakunlangan</span>
                        ) : (
                          <span className="badge bg-live-greenBg text-live-green">
                            <span className="w-1.5 h-1.5 rounded-full bg-live-green animate-pulse" />
                            Zalda
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-16 text-bone-300/40">
                <p>Hech narsa topilmadi</p>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

function SearchIcon(props) {
  return <svg viewBox="0 0 24 24" fill="none" {...props}><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" /><path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>;
}
