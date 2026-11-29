"use client";

export default function DownloadApkPage() {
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
          Android package ready for installation. Place your built file at{" "}
          <code className="rounded bg-slate-100 px-1 text-xs">
            public/apk/app-release.apk
          </code>
          .
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {/* Direct public file download */}
          <a
            href="/apk/app-release.apk"
            download="absher-app.apk"
            className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
          >
            Download APK
          </a>

          {/* API route fallback */}
          <a
            href="/api/apk"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Download via API
          </a>
        </div>
      </div>
    </div>
  );
}
