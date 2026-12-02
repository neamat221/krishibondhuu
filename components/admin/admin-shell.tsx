"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  BarChart3,
  Bell,
  Bug,
  ClipboardList,
  CloudSun,
  LayoutDashboard,
  Menu,
  MessagesSquare,
  Package,
  Settings,
  ShieldCheck,
  Sprout,
  Tag,
  Tractor,
  UserCheck,
  Users,
  X,
} from "lucide-react";

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users", label: "User Management", icon: Users },
  { href: "/admin/farmers", label: "Farmer Management", icon: Tractor },
  { href: "/admin/experts", label: "Expert Management", icon: UserCheck },
  { href: "/admin/products", label: "Product Management", icon: Package },
  { href: "/admin/orders", label: "Order Management", icon: ClipboardList },
  { href: "/admin/disease", label: "AI Disease Management", icon: Bug },
  {
    href: "/admin/weather",
    label: "Weather & Crop Management",
    icon: CloudSun,
  },
  { href: "/admin/prices", label: "Seed & Fertilizer Prices", icon: Tag },
  { href: "/admin/reports", label: "Reports & Analytics", icon: BarChart3 },
  {
    href: "/admin/complaints",
    label: "Complaints & Support",
    icon: MessagesSquare,
  },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const current = nav.find((item) =>
    item.href === "/admin" ? path === "/admin" : path.startsWith(item.href),
  );

  return (
    <div className="min-h-screen bg-[#f3f7f3] text-slate-800">
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[268px] flex-col border-r border-green-100 bg-white transition-transform duration-200 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-green-100 px-5">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-green-700 text-white">
              <Sprout size={20} />
            </span>
            <span>
              <span className="block text-lg font-black tracking-tight text-green-950">
                KrishiBondhu
              </span>
              <span className="block text-[10px] font-bold tracking-[.2em] text-green-700">
                ADMIN PANEL
              </span>
            </span>
          </Link>
          <button
            type="button"
            className="rounded-lg p-2 text-slate-500 lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">
            Manage platform
          </p>
          <div className="grid gap-1">
            {nav.map((item) => {
              const active =
                item.href === "/admin"
                  ? path === "/admin"
                  : path.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "bg-green-700 text-white shadow-sm"
                      : "text-slate-600 hover:bg-green-50 hover:text-green-800"
                  }`}
                >
                  <item.icon size={18} />
                  <span className="flex-1">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
        <div className="border-t border-green-100 p-4">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-green-50 hover:text-green-800"
          >
            <ArrowLeft size={17} /> Back to website
          </Link>
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-green-50 p-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-green-800 text-sm font-black text-white">
              AD
            </span>
            <div className="min-w-0">
              <b className="block truncate text-sm text-green-950">
                Admin User
              </b>
              <span className="block truncate text-xs text-green-700">
                Super administrator
              </span>
            </div>
            <ShieldCheck
              className="ml-auto shrink-0 text-green-700"
              size={17}
            />
          </div>
        </div>
      </aside>

      <div className="lg:pl-[268px]">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-green-100 bg-white/95 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            className="rounded-xl border border-slate-200 p-2 text-slate-600 lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={19} />
          </button>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-green-700">
              Admin
            </p>
            <h1 className="truncate text-base font-extrabold text-slate-900 sm:text-lg">
              {current?.label ?? "Dashboard"}
            </h1>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/admin/complaints"
              className="relative grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-600 hover:bg-green-50 hover:text-green-800"
              aria-label="Open complaints"
            >
              <Bell size={18} />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
            </Link>
            <Link
              href="/admin/settings"
              className="hidden items-center gap-2 rounded-full border border-green-100 bg-green-50 px-3 py-2 text-sm font-bold text-green-800 sm:flex"
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-green-800 text-[10px] font-black text-white">
                AD
              </span>
              Admin
            </Link>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
