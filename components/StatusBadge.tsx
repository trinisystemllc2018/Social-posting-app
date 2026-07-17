const CONFIG: Record<string, { label: string; dot: string; text: string }> = {
  SCHEDULED: { label: "QUEUED", dot: "bg-amber-400", text: "text-amber-300" },
  PUBLISHED: { label: "POSTED", dot: "bg-teal-400", text: "text-teal-300" },
  FAILED: { label: "FAILED", dot: "bg-red-400", text: "text-red-300" },
};

export default function StatusBadge({ status }: { status: string }) {
  const cfg = CONFIG[status] ?? CONFIG.SCHEDULED;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium mono ${cfg.text}`}>
      <span className={`status-dot w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}
