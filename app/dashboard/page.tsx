"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  CloudSun,
  Leaf,
  ShoppingBasket,
  Users,
  Plus,
  CircleCheck,
  Clock3,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";

export default function DashboardPage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const [activity, setActivity] = useState<string[]>([
    "Viewed local market prices",
    "Checked crop care recommendations",
  ]);

  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, user, router]);

  const addActivity = () =>
    setActivity((a) => ["Added a new crop listing", ...a]);

  if (!ready || !user) {
    return (
      <div className="container-width py-16">
        <div className="card p-6 text-sm text-slate-500">
          Checking your account...
        </div>
      </div>
    );
  }

  const name = user.name;
  const role = user.role;

  return (
    <div className="container-width py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-green-700">
            Your workspace
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight">
            Welcome back, {name} 👋
          </h1>
          <p className="mt-2 text-slate-500">
            Here is a quick overview of your KrishiBondhu activity.
          </p>
        </div>
        <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-bold text-green-800">
          {role} account · Demo
        </span>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Marketplace listings",
            value: "06",
            sub: "Sample products",
            icon: ShoppingBasket,
          },
          {
            label: "Weather outlook",
            value: "29°",
            sub: "Sample temperature",
            icon: CloudSun,
          },
          {
            label: "Plant health checks",
            value: "03",
            sub: "Demo records",
            icon: Leaf,
          },
          {
            label: "Expert connections",
            value: "12",
            sub: "Sample community",
            icon: Users,
          },
        ].map((s) => (
          <div className="card p-5" key={s.label}>
            <div className="flex justify-between">
              <span className="text-sm text-slate-500">{s.label}</span>
              <s.icon className="text-green-700" size={20} />
            </div>
            <p className="mt-4 text-3xl font-black">{s.value}</p>
            <p className="mt-1 text-xs text-slate-400">{s.sub}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_.8fr]">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold">Quick actions</h2>
              <p className="mt-1 text-sm text-slate-500">
                Choose what you want to do today.
              </p>
            </div>
            <Leaf className="text-green-700" />
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              {
                title: "Check crop disease",
                desc: "Explore plant health detection",
                href: "/disease-detection",
                icon: Leaf,
              },
              {
                title: "Sell your harvest",
                desc: "Create a marketplace listing",
                href: "/marketplace",
                icon: ShoppingBasket,
              },
              {
                title: "View weather",
                desc: "See forecast and crop tips",
                href: "/weather",
                icon: CloudSun,
              },
              {
                title: "Ask an expert",
                desc: "Connect with agriculture experts",
                href: "/experts",
                icon: Users,
              },
            ].map((a) => (
              <Link
                href={a.href}
                key={a.title}
                className="flex items-center gap-3 rounded-2xl border border-slate-100 p-4 transition hover:border-green-200 hover:bg-green-50"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-green-100 text-green-800">
                  <a.icon size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <b className="block">{a.title}</b>
                  <small className="text-slate-500">{a.desc}</small>
                </span>
                <ArrowUpRight size={17} className="text-slate-400" />
              </Link>
            ))}
          </div>
        </div>
        <div className="card p-6">
          <h2 className="text-xl font-extrabold">Recent activity</h2>
          <div className="mt-5 space-y-4">
            {activity.map((a, i) => (
              <div key={i} className="flex gap-3">
                <span className="mt-1 text-green-700">
                  <CircleCheck size={17} />
                </span>
                <div>
                  <p className="text-sm font-semibold">{a}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {i === 0 ? "Just now" : "Earlier"}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={addActivity}
            className="btn-light mt-6 w-full text-sm"
          >
            <Plus size={16} /> Add demo activity
          </button>
        </div>
      </div>
      <p className="mt-6 flex items-center gap-2 text-xs text-slate-400">
        <Clock3 size={14} /> Dashboard uses sample data. Connect authentication
        and a database for real accounts and records.
      </p>
    </div>
  );
}
