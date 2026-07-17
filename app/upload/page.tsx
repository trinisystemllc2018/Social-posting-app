"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type UploadResult = {
  inserted: number;
  errors: { row: number; message: string }[];
};

export default function UploadPage() {
  const [result, setResult] = useState<UploadResult | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  async function handleFile(file: File) {
    setUploading(true);
    setResult(null);
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json();
    setResult(data);
    setUploading(false);
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <Link href="/" className="text-xs text-[var(--dim)] hover:text-teal-300 mono">
        ← Back to queue
      </Link>

      <h1 className="text-2xl font-bold tracking-tight mt-4 mb-1">Upload posts</h1>
      <p className="text-sm text-[var(--dim)] mb-8">
        Drop in an Excel or CSV file with your batch of posts. Each row becomes one scheduled post.
      </p>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-5 mb-6">
        <h2 className="text-sm font-semibold mb-2">Expected columns</h2>
        <table className="w-full text-xs mono text-[var(--dim)]">
          <thead>
            <tr className="text-teal-300 text-left">
              <th className="pb-1 pr-4">Platform</th>
              <th className="pb-1 pr-4">Content</th>
              <th className="pb-1 pr-4">ImageURL</th>
              <th className="pb-1">ScheduledFor</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="pr-4">FACEBOOK</td>
              <td className="pr-4">HP printer offline? We fix it in minutes...</td>
              <td className="pr-4">(optional)</td>
              <td>2026-07-21 09:00</td>
            </tr>
            <tr>
              <td className="pr-4">INSTAGRAM</td>
              <td className="pr-4">Free PC Cleaner download this week 🧹</td>
              <td className="pr-4">https://.../image.jpg</td>
              <td>2026-07-22 12:00</td>
            </tr>
          </tbody>
        </table>
        <p className="mt-3 text-xs text-[var(--dim)]">
          Platform must be <span className="text-teal-300">FACEBOOK</span>, <span className="text-teal-300">INSTAGRAM</span>, or <span className="text-teal-300">GBP</span>. Instagram posts require an ImageURL.
        </p>
      </div>

      <a
        href="/post-template.xlsx"
        download
        className="inline-flex items-center gap-1.5 text-xs text-teal-300 hover:text-teal-200 mono mb-6"
      >
        ⬇ Download starter template (.xlsx)
      </a>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) handleFile(file);
        }}
        onClick={() => inputRef.current?.click()}
        className={`rounded-xl border-2 border-dashed p-10 text-center cursor-pointer transition-colors ${
          dragging ? "border-teal-400 bg-teal-400/5" : "border-[var(--border)] hover:border-teal-400/50"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
        <p className="text-sm text-[var(--ink)] font-medium mb-1">
          {uploading ? "Uploading…" : "Drop your .xlsx or .csv file here"}
        </p>
        <p className="text-xs text-[var(--dim)]">or click to browse</p>
      </div>

      {result && (
        <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--panel)] p-5">
          <p className="text-sm font-medium text-teal-300 mb-2">
            {result.inserted} post{result.inserted !== 1 ? "s" : ""} added to the queue
          </p>
          {result.errors.length > 0 && (
            <div>
              <p className="text-xs text-red-400 font-medium mb-1">
                {result.errors.length} row(s) skipped:
              </p>
              <ul className="text-xs text-[var(--dim)] mono space-y-0.5">
                {result.errors.map((e, i) => (
                  <li key={i}>Row {e.row}: {e.message}</li>
                ))}
              </ul>
            </div>
          )}
          <button
            onClick={() => router.push("/")}
            className="mt-4 px-4 py-2 rounded-lg bg-teal-400 text-[#04201c] font-semibold text-sm hover:bg-teal-300"
          >
            View queue →
          </button>
        </div>
      )}
    </div>
  );
}
