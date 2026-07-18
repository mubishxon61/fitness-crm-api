import { useState, useMemo, useEffect } from "react";
import AppLayout from "../layouts/AppLayout";
import { getPlans, addPlan, deletePlan } from "../api/plans.js";
import { getClients } from "../api/clients.js";
import { formatMoney } from "../utils/format";

export default function PlansPage() {
  const [version, setVersion] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [plans, setPlans] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([getPlans(), getClients()])
      .then(([p, c]) => { if (!cancelled) { setPlans(p); setClients(c); setError(""); } })
      .catch((e) => { if (!cancelled) setError(e.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [version]);

  const usageCount = (planId) =>
    clients.filter((c) => (c.planId || c.plan_id) === planId).length;

  function refresh() { setVersion((v) => v + 1); }

  async function handleDelete(plan) {
    if (usageCount(plan.id) > 0) {
      alert("Bu tarifdan foydalanayotgan mijozlar bor, avval ularni boshqa tarifga o'tkazing.");
      return;
    }
    if (confirm(`"${plan.name}" tarifi o'chirilsinmi?`)) {
      try {
        await deletePlan(plan.id);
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
          <h1 className="text-2xl font-bold tracking-tight">Tariflar boshqaruvi</h1>
          <p className="text-bone-300/60 text-sm mt-1">Obuna paketlarini qo'shish va boshqarish</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-volt flex items-center gap-2">
          <PlusIcon className="w-4 h-4" />
          Yangi tarif
        </button>
      </div>

      {error && (
        <div className="mb-5 text-sm text-live-red bg-live-redBg/50 border border-live-red/20 rounded-xl px-4 py-3">
          API xatosi: {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-16 text-bone-300/40 text-sm">Yuklanmoqda...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {plans.map((p) => (
            <div key={p.id} className="card p-6 flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-volt/10 border border-volt/20 flex items-center justify-center text-volt">
                  <TagIcon className="w-5 h-5" />
                </div>
                <button
                  onClick={() => handleDelete(p)}
                  className="p-1.5 rounded-lg hover:bg-live-redBg text-bone-300/40 hover:text-live-red transition-colors"
                  title="O'chirish"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
              <h3 className="font-display font-semibold text-base mb-1">{p.name}</h3>
              <p className="text-2xl font-bold font-display text-volt mb-3">{formatMoney(p.price)}</p>
              <div className="mt-auto pt-3 border-t border-white/5 flex items-center justify-between text-xs text-bone-300/50">
                <span>{p.durationDays || p.duration_days} kun</span>
                <span>{usageCount(p.id)} mijoz</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {plans.length === 0 && !loading && (
        <div className="text-center py-16 text-bone-300/40">
          <p>Hozircha tariflar qo'shilmagan</p>
        </div>
      )}

      {modalOpen && (
        <PlanFormModal
          onClose={() => setModalOpen(false)}
          onSaved={() => { setModalOpen(false); refresh(); }}
        />
      )}
    </AppLayout>
  );
}

function PlanFormModal({ onClose, onSaved }) {
  const [name, setName] = useState("");
  const [durationDays, setDurationDays] = useState(30);
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!name.trim()) { setError("Tarif nomini kiriting"); return; }
    if (!durationDays || durationDays <= 0) { setError("Davomiylikni to'g'ri kiriting"); return; }
    if (!price || price <= 0) { setError("Narxni to'g'ri kiriting"); return; }
    setSaving(true);
    try {
      await addPlan({ name: name.trim(), durationDays: Number(durationDays), price: Number(price) });
      onSaved();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/80 backdrop-blur-sm px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md card p-7 animate-fade-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-xl font-bold">Yangi tarif qo'shish</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/5 text-bone-300/50 hover:text-bone-100">
            <XIcon className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="label-field" htmlFor="name">Tarif nomi</label>
            <input id="name" className="input-field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Masalan: 1 oylik cheklanmagan" autoFocus />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-field" htmlFor="duration">Davomiyligi (kun)</label>
              <input id="duration" type="number" className="input-field font-mono" value={durationDays} onChange={(e) => setDurationDays(e.target.value)} min={1} />
            </div>
            <div>
              <label className="label-field" htmlFor="price">Narxi (so'm)</label>
              <input id="price" type="number" className="input-field font-mono" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="300000" min={0} />
            </div>
          </div>
          {error && (
            <div className="text-sm text-live-red bg-live-redBg/50 border border-live-red/20 rounded-xl px-3.5 py-2.5">{error}</div>
          )}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">Bekor qilish</button>
            <button type="submit" disabled={saving} className="btn-volt flex-1">
              {saving ? "Saqlanmoqda..." : "Qo'shish"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PlusIcon(props) {
  return <svg viewBox="0 0 24 24" fill="none" {...props}><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
}
function TagIcon(props) {
  return <svg viewBox="0 0 24 24" fill="none" {...props}><path d="M11.5 3.5h5a2 2 0 0 1 2 2v5a2 2 0 0 1-.59 1.41l-7 7a2 2 0 0 1-2.82 0l-5-5a2 2 0 0 1 0-2.82l7-7a2 2 0 0 1 1.41-.59Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><circle cx="15.5" cy="7.5" r="1.25" fill="currentColor" /></svg>;
}
function TrashIcon(props) {
  return <svg viewBox="0 0 24 24" fill="none" {...props}><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-7 0v12a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
function XIcon(props) {
  return <svg viewBox="0 0 24 24" fill="none" {...props}><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
}
