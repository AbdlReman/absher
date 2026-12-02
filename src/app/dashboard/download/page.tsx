"use client";

import { useMemo } from "react";

function siteUrl() {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");
  if (!raw) return "";
  return raw.startsWith("http") ? raw.replace(/\/$/, "") : `https://${raw.replace(/\/$/, "")}`;
}

export default function DownloadApkPage() {
  const apkHref = useMemo(() => {
    const custom = process.env.NEXT_PUBLIC_APK_URL?.trim();
    if (custom) return custom;
    // Same-origin static file (place APK in public/apk/app-release.apk)
    return "/apk/app-release.apk";
  }, []);

  const absoluteHint = useMemo(() => {
    const custom = process.env.NEXT_PUBLIC_APK_URL?.trim();
    if (custom) return custom;
    const base = siteUrl();
    return base ? `${base}/apk/app-release.apk` : "/apk/app-release.apk";
  }, []);

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-semibold text-slate-900">Download APK</h1>
      <p className="mt-1 text-slate-500">
        Download the Absher mobile app for Android
      </p>

      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-900 text-sm font-semibold text-white">
          APK
        </div>

        <h2 className="mt-4 text-lg font-medium text-slate-900">
          Absher Mobile App
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Tap the button below to download the Android APK.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a
            href={apkHref}
            download="absher-app.apk"
            className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
          >
            Download APK
          </a>

          <a
            href="/api/apk"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Download via API
          </a>
        </div>

        <p className="mt-4 break-all text-xs text-slate-400">
          Link: {absoluteHint}
        </p>

        <div className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
          If download fails (404), upload your built APK as{" "}
          <code className="rounded bg-amber-100 px-1">
            public/apk/app-release.apk
          </code>{" "}
          and redeploy, or set{" "}
          <code className="rounded bg-amber-100 px-1">NEXT_PUBLIC_APK_URL</code>{" "}
          to a direct APK link (Cloudinary/raw).
        </div>
      </div>
    </div>
  );
}
