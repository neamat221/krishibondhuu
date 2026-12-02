"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Leaf,
  ShieldCheck,
  ShoppingBasket,
  Sprout,
  Tractor,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import type { AuthRole } from "@/lib/auth";

const roleOptions: {
  value: AuthRole;
  label: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    value: "Farmer",
    label: "Farmer",
    description: "Sell harvests and get crop guidance",
    icon: Tractor,
  },
  {
    value: "Buyer",
    label: "Buyer",
    description: "Discover fresh produce and supplies",
    icon: ShoppingBasket,
  },
  {
    value: "Expert",
    label: "Expert",
    description: "Answer questions from the community",
    icon: Users,
  },
];

const districts = [
  "Dhaka",
  "Barishal",
  "Patuakhali",
  "Jhalokathi",
  "Khulna",
  "Chattogram",
  "Rajshahi",
  "Sylhet",
  "Rangpur",
  "Mymensingh",
];

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    district: "",
    password: "",
    confirm: "",
  });
  const [role, setRole] = useState<AuthRole>("Farmer");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const update =
    (field: keyof typeof form) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (!agreed) {
      setError("Please accept the terms to create your account.");
      return;
    }

    setLoading(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        district: form.district,
        role,
        password: form.password,
      });
      setDone(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not create your account.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="container-width flex min-h-[70vh] items-center justify-center py-16">
        <div className="card w-full max-w-lg p-8 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-green-100 text-green-700">
            <CheckCircle2 size={32} />
          </span>
          <h1 className="mt-5 text-2xl font-black tracking-tight">
            Welcome, {form.name.split(" ")[0]}!
          </h1>
          <p className="mt-2 text-slate-500">
            Your {role.toLowerCase()} account has been created. You can now
            explore your dashboard.
          </p>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="btn-primary mt-6"
          >
            Continue to dashboard <ArrowRight size={17} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container-width py-12">
      <div className="grid items-start gap-8 lg:grid-cols-[.9fr_1.1fr]">
        <div className="relative overflow-hidden rounded-[28px] bg-green-900 px-8 py-10 text-white">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-green-700/40" />
          <div className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-green-700/30" />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider">
              <Sprout size={15} /> Join KrishiBondhu
            </span>
            <h1 className="mt-6 text-4xl font-black leading-tight tracking-tight">
              Grow together with a smarter farming community.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-7 text-green-100/80">
              Create an account to sell your harvests, find fresh produce and
              get practical advice from agriculture experts.
            </p>
            <div className="mt-8 grid gap-4">
              {[
                {
                  icon: Leaf,
                  title: "Crop care guidance",
                  text: "Check plant health and get useful next steps.",
                },
                {
                  icon: ShoppingBasket,
                  title: "A fair marketplace",
                  text: "Connect directly with buyers and sellers.",
                },
                {
                  icon: ShieldCheck,
                  title: "A trusted community",
                  text: "Verified accounts and expert support.",
                },
              ].map((item) => (
                <div key={item.title} className="flex gap-3">
                  <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-white/10">
                    <item.icon size={19} />
                  </span>
                  <div>
                    <p className="font-bold">{item.title}</p>
                    <p className="text-sm text-green-100/70">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black tracking-tight">
                Create your account
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                It takes less than a minute.
              </p>
            </div>
            <Link href="/" className="text-sm font-bold text-green-800">
              Back home
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 grid gap-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5">
                <span className="text-xs font-bold text-slate-600">
                  Full name
                </span>
                <input
                  className="field"
                  placeholder="Neamat Ullah"
                  value={form.name}
                  onChange={update("name")}
                  autoComplete="name"
                />
              </label>
              <label className="grid gap-1.5">
                <span className="text-xs font-bold text-slate-600">
                  Phone number
                </span>
                <input
                  className="field"
                  placeholder="01712 00000"
                  value={form.phone}
                  onChange={update("phone")}
                  autoComplete="tel"
                />
              </label>
            </div>

            <label className="grid gap-1.5">
              <span className="text-xs font-bold text-slate-600">
                Email address
              </span>
              <input
                className="field"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={update("email")}
                autoComplete="email"
              />
            </label>

            <div className="grid gap-2">
              <span className="text-xs font-bold text-slate-600">
                I am joining as
              </span>
              <div className="grid gap-3 sm:grid-cols-3">
                {roleOptions.map((option) => {
                  const active = role === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setRole(option.value)}
                      aria-pressed={active}
                      className={`rounded-2xl border p-4 text-left transition ${
                        active
                          ? "border-green-600 bg-green-50 shadow-[0_0_0_3px_rgba(23,107,69,0.12)]"
                          : "border-slate-200 hover:border-green-300 hover:bg-green-50/50"
                      }`}
                    >
                      <span
                        className={`grid h-9 w-9 place-items-center rounded-xl ${
                          active
                            ? "bg-green-700 text-white"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <option.icon size={18} />
                      </span>
                      <b className="mt-3 block text-sm">{option.label}</b>
                      <small className="mt-0.5 block text-[11px] leading-4 text-slate-500">
                        {option.description}
                      </small>
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="grid gap-1.5">
              <span className="text-xs font-bold text-slate-600">District</span>
              <select
                className="field"
                value={form.district}
                onChange={update("district")}
              >
                <option value="">Select your district</option>
                {districts.map((district) => (
                  <option key={district}>{district}</option>
                ))}
              </select>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5">
                <span className="text-xs font-bold text-slate-600">
                  Password
                </span>
                <input
                  className="field"
                  type="password"
                  placeholder="At least 6 characters"
                  value={form.password}
                  onChange={update("password")}
                  autoComplete="new-password"
                />
              </label>
              <label className="grid gap-1.5">
                <span className="text-xs font-bold text-slate-600">
                  Confirm password
                </span>
                <input
                  className="field"
                  type="password"
                  placeholder="Repeat your password"
                  value={form.confirm}
                  onChange={update("confirm")}
                  autoComplete="new-password"
                />
              </label>
            </div>

            <label className="flex items-start gap-2.5 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(event) => setAgreed(event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-green-700"
              />
              <span>
                I agree to the terms of service and privacy policy of
                KrishiBondhu.
              </span>
            </label>

            {error && (
              <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="btn-primary w-full"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create account"}{" "}
              {!loading && <ArrowRight size={17} />}
            </button>

            <p className="text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link href="/login" className="font-bold text-green-800">
                Log in
              </Link>
            </p>
            <p className="text-center text-xs text-slate-400">
              Your account details are saved securely to the server.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
