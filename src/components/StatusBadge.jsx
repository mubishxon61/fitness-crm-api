import { STATUS_CONFIG } from "../utils/statusConfig";

export default function StatusBadge({ status, text }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.active;
  return (
    <span className={`badge ${cfg.badgeBg} ${cfg.badgeText}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {text || cfg.label}
    </span>
  );
}
