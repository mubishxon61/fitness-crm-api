import { useState, useEffect } from "react";
import AppLayout from "../layouts/AppLayout";
import { getTodayStats, getCurrentlyInGym } from "../api/visits.js";
import { getClients } from "../api/clients.js";
import { formatMoney, formatTime, initials } from "../utils/format";

function clientStatusFromApi(client) {
  if (client.debt > 0) return "debt";
  const end = new Date((client.subscriptionEnd || client.subscription_end) + "T23:59:59");
  const diffDays = Math.ceil((end - new Date()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return "expired";
  if (diffDays <= 3) return "warning";
  return "active";
}

export default function DashboardPage() {
  const [stats, setStats] = useState({ todayVisitors: 0, currentlyInGym: 0, monthlyRevenue: 0 });
  const [inGym, setInGym] = useState([]);
  const [statusCounts, setStatusCounts] = useState({ active: 0, warning: 0, expired: 0, debt: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [statsData, gymData, clientsData] = await Promise.all([
          getTodayStats(),
          getCurrentlyInGym(),
          getClients(),
        ]);
        if (cancelled) return;
        setStats(statsData);
        setInGym(gymData);
        const counts = { active: 0, warning: 0, expired: 0, debt: 0 };
        clientsData.forEach((c) => {
          const s = clientStatusFromApi(c);
          counts[s] = (counts[s] || 0) + 1;
        });
        setStatusCounts(counts);
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  return (
    <AppLayout>
      <div className="mb-7">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-bone-300/60 text-sm mt-1">Klubning bugungi va joriy oydagi ko'rsatkichlari</p>
      </div>

      {error && (
        <div className="mb-6 text-sm text-live-red bg-live-redBg/50 border border-live-red/20 rounded-xl px-4 py-3">
          API xatosi: {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-20 text-bone-300/40 text-sm">Yuklanmoqda...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
            <StatCard
              icon={<UsersIcon className="w-5 h-5" />}
              label="Bugun tashrif buyurganlar"
              value={stats.todayVisitors}
              accent="volt"
            />
            <StatCard
              icon={<PulseIcon className="w-5 h-5" />}
              label="Hozir zalda"
              value={stats.currentlyInGym}
              accent="green"
              live
            />
            <StatCard
              icon={<WalletIcon className="w-5 h-5" />}
              label="Joriy oy tushumi"
              value={formatMoney(stats.monthlyRevenue)}
              accent="amber"
              small
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 card p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display font-semibold text-lg">Hozir zalda</h2>
                <span className="badge bg-live-greenBg text-live-green">
                  <span className="w-1.5 h-1.5 rounded-full bg-live-green" />
                  {inGym.length} kishi
                </span>
              </div>
              {inGym.length === 0 ? (
                <div className="text-center py-10 text-bone-300/40 text-sm">Hozircha hech kim zalda yo'q</div>
              ) : (
                <div className="space-y-1">
                  {inGym.map((v) => (
                    <div key={v.id} className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-white/5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-ink-600 border border-white/10 flex items-center justify-center text-xs font-semibold">
                          {initials(v.clientName || v.client_name || "?")}
                        </div>
                        <span className="text-sm font-medium">{v.clientName || v.client_name}</span>
                      </div>
                      <span className="text-xs font-mono text-bone-300/50">
                        {formatTime(v.checkInAt || v.check_in_at)} dan beri
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card p-6">
              <h2 className="font-display font-semibold text-lg mb-5">Obunalar holati</h2>
              <div className="space-y-4">
                <StatusRow label="Faol" count={statusCounts.active} total={Object.values(statusCounts).reduce((a, b) => a + b, 0)} color="bg-live-green" />
                <StatusRow label="Tugaydigan (≤3 kun)" count={statusCounts.warning} total={Object.values(statusCounts).reduce((a, b) => a + b, 0)} color="bg-live-amber" />
                <StatusRow
                  label="Muddati o'tgan / Qarzdor"
                  count={statusCounts.expired + statusCounts.debt}
                  total={Object.values(statusCounts).reduce((a, b) => a + b, 0)}
                  color="bg-live-red"
                />
              </div>
            </div>
          </div>
        </>
      )}
    </AppLayout>
  );
}

function StatCard({ icon, label, value, accent, live, small }) {
  const accentMap = {
    volt: "text-volt bg-volt/10 border-volt/20",
    green: "text-live-green bg-live-greenBg border-live-green/20",
    amber: "text-live-amber bg-live-amberBg border-live-amber/20",
  };
  return (
    <div className="card p-6 relative overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${accentMap[accent]}`}>
          {icon}
        </div>
        {live && (
          <span className="flex items-center gap-1.5 text-xs text-live-green font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-live-green animate-pulse" />
            jonli
          </span>
        )}
      </div>
      <div className={`font-display font-bold tracking-tight ${small ? "text-xl" : "text-3xl"}`}>{value}</div>
      <div className="text-bone-300/60 text-sm mt-1">{label}</div>
    </div>
  );
}

function StatusRow({ label, count, total, color }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1.5">
        <span className="text-bone-200">{label}</span>
        <span className="font-mono text-bone-300/60">{count}</span>
      </div>
      <div className="h-1.5 rounded-full bg-ink-600 overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function UsersIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5.5a3 3 0 0 1 0 5.8M21 19.5c-.3-2.6-1.6-4.6-3.5-5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function PulseIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path d="M3 12h4l2-7 4 14 2-7h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function WalletIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <rect x="3" y="6.5" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3 10h18M16 14.5h2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
