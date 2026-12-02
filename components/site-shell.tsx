"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  Sprout,
  UserPlus,
  X,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/components/auth-provider";

const links = [
  { href: "/", label: "Home" },
  { href: "/marketplace", label: "Marketplace" },
  { href: "/disease-detection", label: "Plant Doctor" },
  { href: "/weather", label: "Weather" },
  { href: "/experts", label: "Experts" },
  { href: "/prices", label: "Market Prices" },
];
export function SiteShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const firstName = user?.name.trim().split(" ")[0] || "Account";

  const handleLogout = () => {
    logout();
    setOpen(false);
    router.push("/");
  };

  if (path.startsWith("/admin")) return <>{children}</>;
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 border-b border-green-100 bg-white/95 backdrop-blur">
        <div className="container-width flex h-[76px] items-center justify-between gap-5">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-green-700 text-white">
              <Sprout size={23} />
            </span>
            <span>
              <span className="block text-xl font-black tracking-tight text-green-900">
                KrishiBondhu
              </span>
              <span className="block text-[10px] font-semibold tracking-[.18em] text-green-700">
                SMART AGRICULTURE
              </span>
            </span>
          </Link>
          <nav className="hidden items-center gap-6 lg:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-semibold transition hover:text-green-700 ${path === link.href ? "text-green-800" : "text-slate-600"}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              <>
                <Link href="/dashboard" className="btn-light text-sm">
                  <LayoutDashboard size={16} /> Dashboard
                </Link>
                <details className="relative">
                  <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full bg-green-100 px-3 py-2 text-sm font-bold text-green-800 transition hover:bg-green-200 [&::-webkit-details-marker]:hidden">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-green-700 text-[11px] font-black text-white">
                      {firstName.charAt(0).toUpperCase()}
                    </span>
                    <span className="max-w-[7rem] truncate">{firstName}</span>
                    <ChevronDown size={14} />
                  </summary>
                  <div className="absolute right-0 z-50 mt-2 w-60 rounded-2xl border border-slate-100 bg-white p-2 shadow-xl">
                    <div className="px-3 py-2">
                      <p className="text-xs text-slate-400">Signed in as</p>
                      <p className="truncate text-sm font-bold text-slate-800">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {user.role} · {user.email}
                      </p>
                    </div>
                    <Link
                      href="/dashboard"
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-green-50"
                    >
                      <LayoutDashboard size={15} /> My dashboard
                    </Link>
                    <Link
                      href="/admin"
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-green-50"
                    >
                      <ShieldCheck size={15} /> Admin panel
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut size={15} /> Log out
                    </button>
                  </div>
                </details>
              </>
            ) : (
              <>
                <Link href="/login" className="btn-light text-sm">
                  <LogIn size={16} /> Login
                </Link>
                <Link href="/register" className="btn-primary text-sm">
                  <UserPlus size={16} /> Register
                </Link>
                <Link
                  href="/admin"
                  className="btn-light text-sm"
                  aria-label="Admin dashboard"
                  title="Admin dashboard"
                >
                  <ShieldCheck size={16} />
                </Link>
              </>
            )}
          </div>
          <button
            className="rounded-xl p-2 text-green-900 lg:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open && (
          <nav className="border-t bg-white px-5 py-4 lg:hidden">
            {links.map((link) => (
              <Link
                onClick={() => setOpen(false)}
                key={link.href}
                href={link.href}
                className="block border-b border-slate-100 py-3 font-semibold text-slate-700"
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <div className="mt-4">
                <div className="rounded-2xl bg-green-50 p-3">
                  <p className="text-xs text-slate-500">Signed in as</p>
                  <p className="font-bold text-green-900">{user.name}</p>
                  <p className="text-xs text-slate-500">
                    {user.role} · {user.email}
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link
                    onClick={() => setOpen(false)}
                    href="/dashboard"
                    className="inline-flex btn-primary"
                  >
                    <LayoutDashboard size={16} /> Open dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex btn-light"
                  >
                    <LogOut size={16} /> Log out
                  </button>
                  <Link
                    onClick={() => setOpen(false)}
                    href="/admin"
                    className="inline-flex btn-light"
                  >
                    Admin dashboard
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  onClick={() => setOpen(false)}
                  href="/login"
                  className="inline-flex btn-light"
                >
                  <LogIn size={16} /> Login
                </Link>
                <Link
                  onClick={() => setOpen(false)}
                  href="/register"
                  className="inline-flex btn-primary"
                >
                  <UserPlus size={16} /> Register
                </Link>
                <Link
                  onClick={() => setOpen(false)}
                  href="/admin"
                  className="inline-flex btn-light"
                >
                  Admin dashboard
                </Link>
              </div>
            )}
          </nav>
        )}
      </header>
      <main>{children}</main>
      <footer className="mt-20 bg-[#103e2c] py-12 text-white">
        <div className="container-width grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 text-xl font-black">
              <Sprout /> KrishiBondhu
            </div>
            <p className="mt-3 max-w-sm text-sm leading-6 text-green-100/75">
              Technology that brings farmers, buyers and agricultural knowledge
              closer together.
            </p>
          </div>
          <div>
            <p className="font-bold">Explore</p>
            <div className="mt-3 grid gap-2 text-sm text-green-100/75">
              <Link href="/marketplace">Marketplace</Link>
              <Link href="/disease-detection">Plant Doctor</Link>
              <Link href="/experts">Talk to an expert</Link>
              <Link href="/login">Log in</Link>
              <Link href="/register">Create an account</Link>
              <Link href="/admin">Admin panel</Link>
            </div>
          </div>
          <div>
            <p className="font-bold">A better future for farming</p>
            <p className="mt-3 text-sm leading-6 text-green-100/75">
              A portfolio-ready starter project. Connect verified data and
              services before real-world use.
            </p>
          </div>
        </div>
        <div className="container-width mt-9 border-t border-white/15 pt-5 text-xs text-green-100/60">
          © {new Date().getFullYear()} KrishiBondhu. Built for Bangladesh.
        </div>
      </footer>
    </div>
  );
}
