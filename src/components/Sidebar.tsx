"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearToken } from "@/lib/api";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: "⌂" },
  { href: "/dashboard/users", label: "Users", icon: "👥" },
  { href: "/dashboard/users/new", label: "Add User", icon: "+" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  function handleLogout() {
    clearToken();
    router.push("/login");
  }

  return (
    <aside className="flex w-60 flex-col bg-absher text-white">
      <div className="border-b border-white/10 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/95 p-1.5">
            <Image
              src="/absher-logo.jpg"
              alt="Absher"
              width={36}
              height={36}
              className="h-8 w-8 object-contain"
            />
          </div>
          <div>
            <p className="text-base font-bold tracking-wide">Absher Admin</p>
            <p className="text-xs text-white/70">E-Services panel</p>
          </div>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3">
        {links.map((link) => {
          const active =
            pathname === link.href ||
            (link.href !== "/dashboard" &&
              link.href !== "/dashboard/users/new" &&
              pathname.startsWith(link.href));
          const isExactNew =
            link.href === "/dashboard/users/new" && pathname === link.href;
          const isActive =
            link.href === "/dashboard/users/new" ? isExactNew : active;

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-white text-absher shadow-sm"
                  : "text-white/85 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="text-base leading-none">{link.icon}</span>
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full rounded-xl bg-white/10 px-3 py-2.5 text-sm font-medium text-white hover:bg-white/20"
        >
          Logout
        </button>
        <p className="mt-3 px-1 text-center text-[10px] text-white/50">
          Ministry of Interior
        </p>
      </div>
    </aside>
  );
}
