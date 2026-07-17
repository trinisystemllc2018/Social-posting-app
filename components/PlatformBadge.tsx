const CONFIG: Record<string, { label: string; icon: string; className: string }> = {
  FACEBOOK: { label: "Facebook", icon: "f", className: "bg-blue-500/15 text-blue-300 border-blue-500/30" },
  INSTAGRAM: { label: "Instagram", icon: "ig", className: "bg-pink-500/15 text-pink-300 border-pink-500/30" },
  GBP: { label: "Business Profile", icon: "G", className: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" },
};

export default function PlatformBadge({ platform }: { platform: string }) {
  const cfg = CONFIG[platform] ?? { label: platform, icon: "?", className: "bg-gray-500/15 text-gray-300 border-gray-500/30" };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md border text-xs font-semibold mono ${cfg.className}`}>
      {cfg.icon} {cfg.label}
    </span>
  );
}
