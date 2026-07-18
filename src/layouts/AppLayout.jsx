import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { initials } from "../utils/format";

const navItemsReception = [
  { to: "/checkin", label: "Check-in", icon: ScanIcon },
  { to: "/clients", label: "Mijozlar", icon: UsersIcon },
];

const navItemsSuperadmin = [
  { to: "/dashboard", label: "Dashboard", icon: GridIcon },
  { to: "/checkin", label: "Check-in", icon: ScanIcon },
  { to: "/clients", label: "Mijozlar", icon: UsersIcon },
  { to: "/plans", label: "Tariflar", icon: TagIcon },
  { to: "/visits", label: "Tashriflar tarixi", icon: ClockIcon },
];

export default function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = user?.role === "superadmin" ? navItemsSuperadmin : navItemsReception;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex bg-ink-900">
     
      <aside className="w-64 shrink-0 bg-ink-800 border-r border-white/5 flex flex-col">
        <div className="px-6 py-6 flex items-center gap-2.5 border-b border-white/5">
          <div className="w-9 h-9 rounded-lg bg-volt flex items-center justify-center shadow-volt">
            <DumbbellIcon className="w-5 h-5 text-ink-900" />
          </div>
          <div>
            <div className="font-display font-bold text-lg leading-none tracking-tight">PULSE</div>
            <div className="text-[11px] text-bone-300/60 mt-0.5">Fitnes CRM</div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? "bg-volt/10 text-volt border border-volt/20"
                    : "text-bone-300/80 hover:text-bone-100 hover:bg-white/5 border border-transparent"
                }`
              }
            >
              <Icon className="w-[18px] h-[18px]" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-white/5">
          <div className="flex items-center gap-3 px-2 py-2 mb-2">
            <div className="w-9 h-9 rounded-full bg-ink-600 border border-white/10 flex items-center justify-center text-xs font-semibold text-bone-200">
              {initials(user?.fullName || "??")}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium truncate">{user?.fullName}</div>
              <div className="text-[11px] text-bone-300/60 capitalize">
                {user?.role === "superadmin" ? "SuperAdmin" : "Reception"}
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-bone-300/70 hover:text-live-red hover:bg-live-redBg/30 transition-colors duration-150"
          >
            <LogoutIcon className="w-[18px] h-[18px]" />
            Chiqish
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 overflow-y-auto">
        <div className="max-w-[1400px] mx-auto px-8 py-8">{children}</div>
      </main>
    </div>
  );
}


function DumbbellIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path d="M6 9v6M4 10.5v3M8.5 8v8M15.5 8v8M20 10.5v3M18 9v6M8.5 12h7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function ScanIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path d="M4 8V5a1 1 0 0 1 1-1h3M20 8V5a1 1 0 0 0-1-1h-3M4 16v3a1 1 0 0 0 1 1h3M20 16v3a1 1 0 0 1-1 1h-3M4 12h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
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
function GridIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
function TagIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path d="M11.5 3.5h5a2 2 0 0 1 2 2v5a2 2 0 0 1-.59 1.41l-7 7a2 2 0 0 1-2.82 0l-5-5a2 2 0 0 1 0-2.82l7-7a2 2 0 0 1 1.41-.59Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="15.5" cy="7.5" r="1.25" fill="currentColor" />
    </svg>
  );
}
function ClockIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 7.5V12l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function LogoutIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path d="M9 4.5H6a1.5 1.5 0 0 0-1.5 1.5v12A1.5 1.5 0 0 0 6 19.5h3M14 16l4-4-4-4M18 12H9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export { DumbbellIcon, ScanIcon, UsersIcon, GridIcon, TagIcon, ClockIcon, LogoutIcon };
