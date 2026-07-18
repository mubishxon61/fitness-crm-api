import { useEffect } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { DumbbellIcon } from "../layouts/AppLayout";
import { useState } from "react";

export default function LoginPage() {
  const { user, login, authLoading, authError, setAuthError } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  if (user) {
    return <Navigate to={user.role === "superadmin" ? "/dashboard" : "/checkin"} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setAuthError("");

    if (!phone.trim()) { setAuthError("Telefon raqamini kiriting"); return; }
    if (!password.trim()) { setAuthError("Parolni kiriting"); return; }

    const found = await login(phone.trim(), password.trim());
    if (found) {
      navigate(found.role === "superadmin" ? "/dashboard" : "/checkin");
    }
  }

  function fillDemo(role) {
    if (role === "admin") {
      setPhone("+998901112233");
      setPassword("admin123");
    } else {
      setPhone("+998907778899");
      setPassword("reception123");
    }
    setAuthError("");
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 rounded-full bg-volt/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-live-green/10 blur-3xl" />

      <div className="w-full max-w-sm relative animate-fade-up">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-volt flex items-center justify-center shadow-volt mb-4">
            <DumbbellIcon className="w-7 h-7 text-ink-900" />
          </div>
          <h1 className="font-display font-bold text-2xl tracking-tight">PULSE</h1>
          <p className="text-bone-300/60 text-sm mt-1">Fitnes klub boshqaruv tizimi</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-7 space-y-4">
          <div>
            <label className="label-field" htmlFor="phone">Telefon raqami</label>
            <input
              id="phone"
              type="tel"
              className="input-field font-mono"
              placeholder="+998 90 123 45 67"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="username"
              autoFocus
            />
          </div>
          <div>
            <label className="label-field" htmlFor="password">Parol</label>
            <input
              id="password"
              type="password"
              className="input-field"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>

          {authError && (
            <div className="text-sm text-live-red bg-live-redBg/50 border border-live-red/20 rounded-xl px-3.5 py-2.5">
              {authError}
            </div>
          )}

          <button type="submit" disabled={authLoading} className="btn-volt w-full justify-center flex items-center gap-2">
            {authLoading ? (
              <>
                <SpinnerIcon className="w-4 h-4 animate-spin" />
                Tekshirilmoqda...
              </>
            ) : "Kirish"}
          </button>
        </form>

        <div className="mt-5 card p-4">
          <p className="text-xs text-bone-300/50 mb-2.5 uppercase tracking-wider font-semibold">Demo hisoblar</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => fillDemo("admin")} className="btn-ghost flex-1 text-xs py-2">
              SuperAdmin
            </button>
            <button type="button" onClick={() => fillDemo("reception")} className="btn-ghost flex-1 text-xs py-2">
              Reception
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SpinnerIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="31.4" strokeDashoffset="10" opacity="0.4" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
