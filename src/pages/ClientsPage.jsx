import { useState, useMemo, useEffect } from "react";
import AppLayout from "../layouts/AppLayout";
import {
  getClients,
  deleteClient as apiDeleteClient,
} from "../api/clients.js";
import { getPlans } from "../api/plans.js";
import { formatDate } from "../utils/format";
import StatusBadge from "../components/StatusBadge";
import { STATUS_CONFIG } from "../utils/statusConfig";
import ClientFormModal from "../components/ClientFormModal";

function daysLeft(subscriptionEnd) {
  if (!subscriptionEnd) return -9999;
  const end = new Date(subscriptionEnd + "T23:59:59");
  return Math.ceil((end - new Date()) / (1000 * 60 * 60 * 24));
}

function clientStatus(client) {
  if (client.debt > 0) return "debt";
  const left = daysLeft(client.subscriptionEnd || client.subscription_end);
  if (left < 0) return "expired";
  if (left <= 3) return "warning";
  return "active";
}

const FILTERS = [
  { key: "all", label: "Barchasi" },
  { key: "active", label: "Faol" },
  { key: "warning", label: "Tugaydigan" },
  { key: "expired", label: "Muddati o'tgan" },
];

export default function ClientsPage() {
  const [version, setVersion] = useState(0);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [clients, setClients] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([getClients(), getPlans()])
      .then(([c, p]) => {
        if (cancelled) return;
        setClients(c);
        setPlans(p);
        setError("");
      })
      .catch((e) => { if (!cancelled) setError(e.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [version]);

  const planMap = useMemo(() => Object.fromEntries(plans.map((p) => [p.id, p])), [plans]);

  const enriched = useMemo(() =>
    clients.map((c) => ({
      ...c,
      status: clientStatus(c),
      left: daysLeft(c.subscriptionEnd || c.subscription_end),
      plan: planMap[c.planId || c.plan_id],
    })),
    [clients, planMap]
  );

  const filtered = useMemo(() => {
    let list = enriched;
    if (filter !== "all") {
      list = list.filter((c) =>
        filter === "expired" ? c.status === "expired" || c.status === "debt" : c.status === filter
      );
    }
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (c) =>
          (c.fullName || c.full_name || "").toLowerCase().includes(q) ||
          (c.phone || "").includes(q) ||
          c.id.toLowerCase().includes(q)
      );
    }
    return list;
  }, [enriched, filter, search]);

  const counts = useMemo(() => ({
    all: enriched.length,
    active: enriched.filter((c) => c.status === "active").length,
    warning: enriched.filter((c) => c.status === "warning").length,
    expired: enriched.filter((c) => c.status === "expired" || c.status === "debt").length,
  }), [enriched]);

  function refresh() { setVersion((v) => v + 1); }

  async function handleDelete(client) {
    const name = client.fullName || client.full_name;
    if (confirm(`"${name}" o'chirilsinmi? Bu amalni qaytarib bo'lmaydi.`)) {
      try {
        await apiDeleteClient(client.id);
        refresh();
      } catch (e) {
        alert("Xatolik: " + e.message);
      }
    }
  }

  return (
    <AppLayout>
      <div className="flex items-start justify-between mb-7 gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Mijozlar</h1>
          <p className="text-bone-300/60 text-sm mt-1">Barcha ro'yxatdan o'tgan mijozlar va obunalari</p>
        </div>
        <button
          onClick={() => { setEditingClient(null); setModalOpen(true); }}
          className="btn-volt flex items-center gap-2"
        >
          <PlusIcon className="w-4 h-4" />
          Mijoz qo'shish
        </button>
      </div>

      {error && (
        <div className="mb-5 text-sm text-live-red bg-live-redBg/50 border border-live-red/20 rounded-xl px-4 py-3">
          API xatosi: {error}
        </div>
      )}

      <div className="flex items-center justify-between gap-4 mb-5 flex-wrap">
        <div className="flex gap-2 flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors duration-150 border ${
                filter === f.key
                  ? "bg-volt/10 border-volt/30 text-volt"
                  : "bg-ink-700 border-white/5 text-bone-300/70 hover:text-bone-100 hover:border-white/10"
              }`}
            >
              {f.label}
              <span className="ml-1.5 text-xs opacity-60">{counts[f.key]}</span>
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-bone-300/40" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ism, telefon yoki ID..."
            className="input-field pl-10"
          />
        </div>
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
                  <th className="px-5 py-3.5 font-semibold">Telefon</th>
                  <th className="px-5 py-3.5 font-semibold">Tarif</th>
                  <th className="px-5 py-3.5 font-semibold">Tugash sanasi</th>
                  <th className="px-5 py-3.5 font-semibold">Holat</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Amallar</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const cfg = STATUS_CONFIG[c.status];
                  const name = c.fullName || c.full_name;
                  const subEnd = c.subscriptionEnd || c.subscription_end;
                  const photo = c.photoUrl || c.photo_url;
                  return (
                    <tr
                      key={c.id}
                      className={`border-b border-white/5 last:border-0 ${cfg.rowBg} hover:brightness-110 transition-[filter]`}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          {photo ? (
                            <img src={photo} alt={name} className="w-9 h-9 rounded-full object-cover border border-white/10" />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-ink-600 border border-white/10 flex items-center justify-center text-xs font-bold">
                              {(name || "?")[0]}
                            </div>
                          )}
                          <div>
                            <div className="font-medium text-bone-100">{name}</div>
                            <div className="text-xs text-bone-300/40 font-mono">{c.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-bone-200">{c.phone}</td>
                      <td className="px-5 py-3.5 text-bone-200">{c.plan?.name || "—"}</td>
                      <td className="px-5 py-3.5">
                        <div className="text-bone-200">{formatDate(subEnd)}</div>
                        <div className="text-xs text-bone-300/40">
                          {c.left >= 0 ? `${c.left} kun qoldi` : `${Math.abs(c.left)} kun o'tdi`}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => { setEditingClient(c); setModalOpen(true); }}
                            className="p-2 rounded-lg hover:bg-white/5 text-bone-300/60 hover:text-volt transition-colors"
                            title="Obunani yangilash / tahrirlash"
                          >
                            <EditIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(c)}
                            className="p-2 rounded-lg hover:bg-live-redBg text-bone-300/60 hover:text-live-red transition-colors"
                            title="O'chirish"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && !loading && (
              <div className="text-center py-16 text-bone-300/40">
                <p>Hech narsa topilmadi</p>
              </div>
            )}
          </div>
        )}
      </div>

      {modalOpen && (
        <ClientFormModal
          client={editingClient}
          plans={plans}
          onClose={() => setModalOpen(false)}
          onSaved={() => { setModalOpen(false); refresh(); }}
        />
      )}
    </AppLayout>
  );
}

function PlusIcon(props) {
  return <svg viewBox="0 0 24 24" fill="none" {...props}><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
}
function SearchIcon(props) {
  return <svg viewBox="0 0 24 24" fill="none" {...props}><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" /><path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>;
}
function EditIcon(props) {
  return <svg viewBox="0 0 24 24" fill="none" {...props}><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>;
}
function TrashIcon(props) {
  return <svg viewBox="0 0 24 24" fill="none" {...props}><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-7 0v12a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
