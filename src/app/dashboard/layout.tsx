"use client";

import AuthGuard from "@/components/AuthGuard";
import Sidebar from "@/components/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="flex min-h-screen bg-absher-bg">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-gray-200/80 bg-white/90 px-6 py-3 backdrop-blur md:px-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-absher">
                Absher E-Services
              </p>
              <p className="text-sm text-gray-500">Admin control panel</p>
            </div>
            <div className="hidden items-center gap-2 rounded-full bg-absher-muted px-3 py-1.5 text-xs font-medium text-absher sm:flex">
              <span className="h-2 w-2 rounded-full bg-absher" />
              Online
            </div>
          </header>
          <main className="flex-1 overflow-auto p-6 md:p-8">{children}</main>
        </div>
      </div>
    </AuthGuard>
  );
}
