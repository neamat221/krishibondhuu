"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Leaf,
  ShieldCheck,
  Sprout,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { DEMO_EMAIL, DEMO_PASSWORD, getLandingPath } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const { user, ready, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (ready && user) router.replace(getLandingPath(user));
  }, [ready, user, router]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);
    try {
      const loggedIn = await login(email, password);
      router.push(getLandingPath(loggedIn));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to log in.");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setError("");
  };

  return (
    <div className="container-width py-12">
      <div className="grid items-start gap-8 lg:grid-cols-[.9fr_1.1fr]">
        <div className="relative overflow-hidden rounded-[28px] bg-green-900 px-8 py-10 text-white">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-green-700/40" />
          <div className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-green-700/30" />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider">
              <Sprout size={15} /> Welcome back
            </span>
            <h1 className="mt-6 text-4xl font-black leading-tight tracking-tight">
              Your farm, market and community in one place.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-7 text-green-100/80">
              Log in to manage your listings, check crop health and stay
              connected with buyers and agriculture experts.
            </p>
            <div className="mt-8 grid gap-4">
              {[
                {
                  icon: Leaf,
                  title: "Crop care guidance",
                  text: "Plant health checks and practical next steps.",
                },
                {
                  icon: ShieldCheck,
                  title: "Your account, secured",
                  text: "Passwords are hashed before storage.",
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
                Log in to your account
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Enter the details you used to register.
              </p>
            </div>
            <Link href="/" className="text-sm font-bold text-green-800">
              Back home
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 grid gap-5">
            <label className="grid gap-1.5">
              <span className="text-xs font-bold text-slate-600">
                Email address
              </span>
              <input
                className="field"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
              />
            </label>

            <label className="grid gap-1.5">
              <span className="text-xs font-bold text-slate-600">Password</span>
              <span className="relative block">
                <input
                  className="field pr-12"
                  type={showPassword ? "text" : "password"}
                  placeholder="Your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 transition hover:text-green-700"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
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
              {loading ? "Logging in..." : "Log in"}{" "}
              {!loading && <ArrowRight size={17} />}
            </button>

            <div className="rounded-2xl border border-dashed border-green-200 bg-green-50/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-green-700">
                    Demo account
                  </p>
                  <p className="mt-1 text-sm text-slate-600">{DEMO_EMAIL}</p>
                  <p className="text-sm text-slate-600">
                    Password: {DEMO_PASSWORD}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={fillDemo}
                  className="btn-light text-sm"
                >
                  Use demo account
                </button>
              </div>
            </div>

            <p className="text-center text-sm text-slate-500">
              New to KrishiBondhu?{" "}
              <Link href="/register" className="font-bold text-green-800">
                Create an account
              </Link>
            </p>
            <p className="text-center text-xs text-slate-400">
              Accounts are verified against the server database.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
