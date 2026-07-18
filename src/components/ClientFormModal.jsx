import { useState } from "react";
import { addClient, updateClient, renewSubscription } from "../api/clients.js";
import { formatMoney } from "../utils/format";

export default function ClientFormModal({ client, plans, onClose, onSaved }) {
  const isEdit = !!client;
  const [fullName, setFullName] = useState(client?.fullName || client?.full_name || "");
  const [phone, setPhone] = useState(client?.phone || "");
  const [photoPreview, setPhotoPreview] = useState(client?.photoUrl || client?.photo_url || "");
  const [planId, setPlanId] = useState(client?.planId || client?.plan_id || plans[0]?.id || "");
  const [paid, setPaid] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(reader.result);
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!fullName.trim()) { setError("Ismni kiriting"); return; }
    if (!phone.trim()) { setError("Telefon raqamini kiriting"); return; }
    if (!planId) { setError("Tarifni tanlang"); return; }

    setSaving(true);
    try {
      if (isEdit) {
        await updateClient(client.id, {
          fullName: fullName.trim(),
          phone: phone.trim(),
          ...(photoPreview ? { photoUrl: photoPreview } : {}),
        });
        await renewSubscription(client.id, planId, paid);
      } else {
        await addClient({
          fullName: fullName.trim(),
          phone: phone.trim(),
          photoUrl: photoPreview,
          planId,
          paid,
        });
      }
      onSaved();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  const selectedPlan = plans.find((p) => p.id === planId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/80 backdrop-blur-sm px-4 py-8"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-lg card p-7 animate-fade-up max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-xl font-bold">
            {isEdit ? "Obunani yangilash" : "Yangi mijoz qo'shish"}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/5 text-bone-300/50 hover:text-bone-100">
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-ink-600 border border-white/10 overflow-hidden flex items-center justify-center shrink-0">
              {photoPreview ? (
                <img src={photoPreview} alt="preview" className="w-full h-full object-cover" />
              ) : (
                <CameraIcon className="w-6 h-6 text-bone-300/30" />
              )}
            </div>
            <div>
              <label className="btn-ghost text-xs py-2 cursor-pointer inline-block">
                Rasm yuklash
                <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
              </label>
              <p className="text-xs text-bone-300/40 mt-1.5">JPG yoki PNG, ixtiyoriy</p>
            </div>
          </div>

          <div>
            <label className="label-field" htmlFor="fullName">Ism familiya</label>
            <input
              id="fullName"
              className="input-field"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Masalan: Aziz Karimov"
              disabled={isEdit}
            />
          </div>

          <div>
            <label className="label-field" htmlFor="phone">Telefon raqami</label>
            <input
              id="phone"
              className="input-field font-mono"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+998 90 123 45 67"
              disabled={isEdit}
            />
          </div>

          <div className="border-t border-white/5 pt-5">
            <label className="label-field" htmlFor="plan">
              {isEdit ? "Yangi tarif (obunani uzaytirish)" : "Tarif"}
            </label>
            <select id="plan" className="input-field" value={planId} onChange={(e) => setPlanId(e.target.value)}>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {formatMoney(p.price)}
                </option>
              ))}
            </select>
            {selectedPlan && (
              <p className="text-xs text-bone-300/40 mt-1.5">
                {selectedPlan.durationDays || selectedPlan.duration_days} kunlik obuna · {formatMoney(selectedPlan.price)}
              </p>
            )}
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={paid}
              onChange={(e) => setPaid(e.target.checked)}
              className="w-4 h-4 rounded accent-volt"
            />
            <span className="text-sm text-bone-200">To'lov qilindi</span>
          </label>

          {error && (
            <div className="text-sm text-live-red bg-live-redBg/50 border border-live-red/20 rounded-xl px-3.5 py-2.5">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">
              Bekor qilish
            </button>
            <button type="submit" disabled={saving} className="btn-volt flex-1">
              {saving ? "Saqlanmoqda..." : isEdit ? "Yangilash" : "Qo'shish"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function XIcon(props) {
  return <svg viewBox="0 0 24 24" fill="none" {...props}><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
}
function CameraIcon(props) {
  return <svg viewBox="0 0 24 24" fill="none" {...props}><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7H8l1-1.8A1 1 0 0 1 9.87 4.7h4.26a1 1 0 0 1 .87.5L16 7h2.5A1.5 1.5 0 0 1 20 8.5v9A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><circle cx="12" cy="13" r="3.2" stroke="currentColor" strokeWidth="1.6" /></svg>;
}
