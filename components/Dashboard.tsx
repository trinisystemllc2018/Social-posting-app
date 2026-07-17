"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import StatusBadge from "./StatusBadge";
import PlatformBadge from "./PlatformBadge";

type Post = {
  id: string;
  platform: string;
  content: string;
  imageUrl: string | null;
  scheduledFor: string;
  status: string;
  errorMessage: string | null;
};

export default function Dashboard() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("ALL");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/posts");
    const data = await res.json();
    setPosts(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch-on-mount
    load();
  }, [load]);

  async function remove(id: string) {
    if (!confirm("Remove this post from the queue?")) return;
    await fetch(`/api/posts/${id}`, { method: "DELETE" });
    load();
  }

  const visible = filter === "ALL" ? posts : posts.filter((p) => p.status === filter);

  const counts = {
    SCHEDULED: posts.filter((p) => p.status === "SCHEDULED").length,
    PUBLISHED: posts.filter((p) => p.status === "PUBLISHED").length,
    FAILED: posts.filter((p) => p.status === "FAILED").length,
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <header className="flex items-start justify-between mb-10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-7 h-7 rounded-md bg-teal-400/15 border border-teal-400/30 flex items-center justify-center text-teal-300 font-bold text-xs mono">
              TS
            </span>
            <span className="text-xs uppercase tracking-widest text-[var(--dim)] mono">
              Trini System LLC
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Post Queue</h1>
          <p className="text-sm text-[var(--dim)] mt-1">
            Scheduled dispatches to Facebook, Instagram &amp; Google Business Profile
          </p>
        </div>
        <Link
          href="/upload"
          className="shrink-0 px-4 py-2.5 rounded-lg bg-teal-400 text-[#04201c] font-semibold text-sm hover:bg-teal-300 transition-colors"
        >
          + Upload posts
        </Link>
      </header>

      <div className="flex gap-2 mb-6">
        {(["ALL", "SCHEDULED", "PUBLISHED", "FAILED"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium mono border transition-colors ${
              filter === f
                ? "bg-[var(--panel)] border-teal-400/40 text-teal-300"
                : "border-[var(--border)] text-[var(--dim)] hover:text-[var(--ink)]"
            }`}
          >
            {f === "ALL" ? `ALL (${posts.length})` : `${f} (${counts[f]})`}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-[var(--dim)] text-sm">Loading queue…</div>
        ) : visible.length === 0 ? (
          <div className="p-10 text-center text-[var(--dim)] text-sm">
            Nothing here yet. <Link href="/upload" className="text-teal-300 underline">Upload a batch of posts</Link> to get started.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-left text-xs uppercase tracking-wider text-[var(--dim)] mono">
                <th className="px-4 py-3 font-medium">Platform</th>
                <th className="px-4 py-3 font-medium">Content</th>
                <th className="px-4 py-3 font-medium">Scheduled for</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {visible.map((p) => (
                <tr key={p.id} className="border-b border-[var(--border)] last:border-0 hover:bg-white/[0.02]">
                  <td className="px-4 py-3 align-top"><PlatformBadge platform={p.platform} /></td>
                  <td className="px-4 py-3 align-top max-w-sm">
                    <p className="line-clamp-2 text-[var(--ink)]">{p.content}</p>
                    {p.errorMessage && (
                      <p className="text-xs text-red-400 mt-1">{p.errorMessage}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 align-top mono text-[var(--dim)] whitespace-nowrap">
                    {new Date(p.scheduledFor).toLocaleString(undefined, {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </td>
                  <td className="px-4 py-3 align-top"><StatusBadge status={p.status} /></td>
                  <td className="px-4 py-3 align-top text-right">
                    <button
                      onClick={() => remove(p.id)}
                      className="text-xs text-[var(--dim)] hover:text-red-400 transition-colors"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
