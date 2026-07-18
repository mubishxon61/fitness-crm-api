import { useState, useRef, useEffect, useCallback } from "react";
import AppLayout from "../layouts/AppLayout";
import {
  searchClientByIdOrPhone,
  getClientById,
} from "../api/clients.js";
import {
  checkIn as apiCheckIn,
  getOpenVisitForClient,
} from "../api/visits.js";
import { getPlans } from "../api/plans.js";
import { formatDate } from "../utils/format";

function daysLeft(subscriptionEnd) {
  const end = new Date((subscriptionEnd) + "T23:59:59");
  return Math.ceil((end - new Date()) / (1000 * 60 * 60 * 24));
}

function clientStatus(client) {
  if (client.debt > 0) return "debt";
  const left = daysLeft(client.subscriptionEnd || client.subscription_end);
  if (left < 0) return "expired";
  if (left <= 3) return "warning";
  return "active";
}

export default function CheckinPage() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [searching, setSearching] = useState(false);
  const [plans, setPlans] = useState([]);
  const inputRef = useRef(null);

  const focusInput = useCallback(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    focusInput();
    getPlans().then(setPlans).catch(() => {});
  }, [focusInput]);

  useEffect(() => {
    if (!result) return;
    const t = setTimeout(() => {
      setResult(null);
      setQuery("");
      focusInput();
    }, 4200);
    return () => clearTimeout(t);
  }, [result, focusInput]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!query.trim() || searching) return;

    setSearching(true);
    try {
      const client = await searchClientByIdOrPhone(query);
      if (!client) {
        setResult({ type: "notfound", query });
        setQuery("");
        return;
      }

      const status = clientStatus(client);
      const left = daysLeft(client.subscriptionEnd || client.subscription_end);
      const plan = plans.find((p) => p.id === (client.planId || client.plan_id));
      const openVisit = await getOpenVisitForClient(client.id);
      const wasOpen = !!openVisit;
      const allowed = status === "active" || status === "warning";

      await apiCheckIn(client.id);

      setResult({
        type: "found",
        client,
        status,
        left,
        plan,
        allowed,
        action: wasOpen ? "checkout" : "checkin",
      });
      setQuery("");
    } catch (err) {
      setResult({ type: "error", message: err.message });
      setQuery("");
    } finally {
      setSearching(false);
    }
  }

  return (
    <AppLayout>
      <div className="mb-7">
        <h1 className="text-2xl font-bold tracking-tight">Check-in</h1>
        <p className="text-bone-300/60 text-sm mt-1">
          Mijoz ID raqami yoki telefon raqamini kiriting, yoki QR kodni skanerlang
        </p>
      </div>

      <div className="flex flex-col items-center justify-center py-10">
        <form onSubmit={handleSubmit} className="w-full max-w-xl">
          <div className="relative">
            <SearchIcon className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-bone-300/40" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Mijoz ID yoki telefon raqami..."
              className="w-full bg-ink-700 border-2 border-white/10 focus:border-volt/60 rounded-2xl
                         pl-14 pr-5 py-5 text-lg font-mono text-bone-100 placeholder:text-bone-300/30
                         outline-none transition-colors duration-150 shadow-card"
              autoComplete="off"
              disabled={searching}
            />
            {searching && (
              <div className="absolute right-5 top-1/2 -translate-y-1/2">
                <SpinnerIcon className="w-5 h-5 text-volt animate-spin" />
              </div>
            )}
          </div>
          <p className="text-center text-xs text-bone-300/40 mt-3">
            Enter tugmasini bosing yoki skanerdan kod kelishini kuting
          </p>
        </form>

        {!result && (
          <div className="mt-14 flex flex-col items-center text-bone-300/30">
            <div className="relative w-20 h-20 flex items-center justify-center mb-4">
              <span className="absolute inset-0 rounded-full border-2 border-volt/20 animate-pulse-ring" />
              <ScanBigIcon className="w-10 h-10 text-bone-300/25" />
            </div>
            <p className="text-sm">Natija shu yerda ko'rinadi</p>
          </div>
        )}
      </div>

      {result && <ResultModal result={result} onClose={() => { setResult(null); setQuery(""); focusInput(); }} />}
    </AppLayout>
  );
}

function ResultModal({ result, onClose }) {
  const isGranted = result.type === "found" && result.allowed;
  const isCheckout = result.type === "found" && result.action === "checkout";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/80 backdrop-blur-sm px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg animate-fade-up" onClick={(e) => e.stopPropagation()}>
        {result.type === "error" ? (
          <div className="card border-2 border-live-red/40 bg-live-redBg/40 p-10 text-center">
            <h2 className="font-display text-2xl font-bold text-live-red mb-2">Xatolik</h2>
            <p className="text-bone-300/60 text-sm">{result.message}</p>
            <button onClick={onClose} className="btn-ghost mt-6">Yopish</button>
          </div>
        ) : result.type === "notfound" ? (
          <div className="card border-2 border-live-red/40 bg-live-redBg/40 p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-live-red/15 flex items-center justify-center mx-auto mb-5">
              <XIcon className="w-8 h-8 text-live-red" />
            </div>
            <h2 className="font-display text-2xl font-bold text-live-red mb-1">Mijoz topilmadi</h2>
            <p className="text-bone-300/60 text-sm">"{result.query}" bo'yicha hech narsa topilmadi</p>
            <button onClick={onClose} className="btn-ghost mt-6">Yopish</button>
          </div>
        ) : isGranted ? (
          <GrantedCard result={result} isCheckout={isCheckout} onClose={onClose} />
        ) : (
          <DeniedCard result={result} onClose={onClose} />
        )}
      </div>
    </div>
  );
}

function GrantedCard({ result, isCheckout, onClose }) {
  const { client, left, plan } = result;
  const photoUrl = client.photoUrl || client.photo_url;
  const fullName = client.fullName || client.full_name;
  return (
    <div className="card border-2 border-live-green/40 bg-live-greenBg/40 p-8 text-center relative overflow-hidden">
      <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-live-green/10 blur-2xl" />
      <div className="relative">
        <div className="relative w-24 h-24 mx-auto mb-5">
          <span className="absolute inset-0 rounded-full bg-live-green/20 animate-pulse-ring" />
          {photoUrl ? (
            <img src={photoUrl} alt={fullName} className="relative w-24 h-24 rounded-full object-cover border-2 border-live-green/60" />
          ) : (
            <div className="relative w-24 h-24 rounded-full bg-ink-600 border-2 border-live-green/60 flex items-center justify-center text-2xl font-bold">
              {(fullName || "?")[0]}
            </div>
          )}
          <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-live-green flex items-center justify-center border-2 border-ink-700">
            <CheckIcon className="w-4 h-4 text-ink-900" />
          </div>
        </div>
        <h2 className="font-display text-2xl font-bold text-live-green mb-1">
          {isCheckout ? "Xayr! Chiqish qayd etildi" : "Ruxsat berildi"}
        </h2>
        <p className="text-lg font-semibold text-bone-100">{fullName}</p>
        <p className="text-bone-300/60 text-sm mb-5">{plan?.name}</p>
        {!isCheckout && (
          <div className="inline-flex items-center gap-2 bg-ink-800/60 border border-live-green/20 rounded-full px-4 py-2">
            <ClockDotIcon className="w-4 h-4 text-live-green" />
            <span className="text-sm font-mono text-live-green font-semibold">
              {left === 0 ? "Bugun tugaydi" : `${left} kun qoldi`}
            </span>
          </div>
        )}
        <div className="mt-6">
          <button onClick={onClose} className="btn-ghost">Yopish</button>
        </div>
      </div>
    </div>
  );
}

function DeniedCard({ result, onClose }) {
  const { client, status } = result;
  const reason = status === "expired" ? "Muddat tugagan" : status === "debt" ? "Qarzdorlik mavjud" : "Ruxsat yo'q";
  const photoUrl = client.photoUrl || client.photo_url;
  const fullName = client.fullName || client.full_name;
  const subEnd = client.subscriptionEnd || client.subscription_end;
  return (
    <div className="card border-2 border-live-red/40 bg-live-redBg/40 p-8 text-center relative overflow-hidden">
      <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-live-red/10 blur-2xl" />
      <div className="relative">
        <div className="relative w-24 h-24 mx-auto mb-5">
          <span className="absolute inset-0 rounded-full bg-live-red/20 animate-pulse-ring" />
          {photoUrl ? (
            <img src={photoUrl} alt={fullName} className="relative w-24 h-24 rounded-full object-cover border-2 border-live-red/60 grayscale" />
          ) : (
            <div className="relative w-24 h-24 rounded-full bg-ink-600 border-2 border-live-red/60 flex items-center justify-center text-2xl font-bold grayscale">
              {(fullName || "?")[0]}
            </div>
          )}
          <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-live-red flex items-center justify-center border-2 border-ink-700">
            <XIcon className="w-4 h-4 text-white" />
          </div>
        </div>
        <h2 className="font-display text-2xl font-bold text-live-red mb-1">Ruxsat yo'q — {reason}</h2>
        <p className="text-lg font-semibold text-bone-100">{fullName}</p>
        <p className="text-bone-300/60 text-sm mb-5">
          Obuna muddati: {formatDate(subEnd)}
          {client.debt > 0 && <> · Qarz: {new Intl.NumberFormat("uz-UZ").format(client.debt)} so'm</>}
        </p>
        <button onClick={onClose} className="btn-ghost">Yopish</button>
      </div>
    </div>
  );
}

function SearchIcon(props) {
  return <svg viewBox="0 0 24 24" fill="none" {...props}><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" /><path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>;
}
function ScanBigIcon(props) {
  return <svg viewBox="0 0 24 24" fill="none" {...props}><path d="M4 8V5a1 1 0 0 1 1-1h3M20 8V5a1 1 0 0 0-1-1h-3M4 16v3a1 1 0 0 0 1 1h3M20 16v3a1 1 0 0 1-1 1h-3M4 12h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
function CheckIcon(props) {
  return <svg viewBox="0 0 24 24" fill="none" {...props}><path d="M5 12.5 9.5 17 19 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
function XIcon(props) {
  return <svg viewBox="0 0 24 24" fill="none" {...props}><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>;
}
function ClockDotIcon(props) {
  return <svg viewBox="0 0 24 24" fill="none" {...props}><circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" /><path d="M12 7.5V12l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
function SpinnerIcon(props) {
  return <svg viewBox="0 0 24 24" fill="none" {...props}><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="31.4" strokeDashoffset="10" opacity="0.3" /><path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>;
}
