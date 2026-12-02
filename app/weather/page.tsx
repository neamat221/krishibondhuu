"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CloudSun,
  CloudRain,
  Wind,
  Droplets,
  Sprout,
  AlertCircle,
  RefreshCw,
  Loader2,
  AlertTriangle,
} from "lucide-react";

type WeatherCurrent = {
  temp: number;
  feelsLike: number;
  condition: string;
  icon: string;
  humidity: number;
  wind: number;
  rainChance: number;
};

type WeatherDay = {
  label: string;
  condition: string;
  icon: string;
  high: number;
  low: number;
  rainChance: number;
};

type WeatherData = {
  location: string;
  current: WeatherCurrent;
  days: WeatherDay[];
  provider: string;
  updatedAt: string;
};

const fallback: WeatherData = {
  location: "Dhaka, Bangladesh",
  current: {
    temp: 29,
    feelsLike: 31,
    condition: "Partly cloudy",
    icon: "🌤️",
    humidity: 72,
    wind: 12,
    rainChance: 30,
  },
  days: [
    {
      label: "Today",
      condition: "Partly cloudy",
      icon: "☀️",
      high: 29,
      low: 23,
      rainChance: 30,
    },
    {
      label: "Saturday",
      condition: "Light rain",
      icon: "🌦️",
      high: 27,
      low: 22,
      rainChance: 60,
    },
    {
      label: "Sunday",
      condition: "Sunny",
      icon: "☀️",
      high: 30,
      low: 23,
      rainChance: 10,
    },
    {
      label: "Monday",
      condition: "Cloudy",
      icon: "☁️",
      high: 28,
      low: 22,
      rainChance: 35,
    },
    {
      label: "Tuesday",
      condition: "Light rain",
      icon: "🌧️",
      high: 26,
      low: 21,
      rainChance: 70,
    },
  ],
  provider: "sample",
  updatedAt: "",
};

export default function WeatherPage() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [setupNeeded, setSetupNeeded] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    setSetupNeeded(false);
    try {
      const response = await fetch("/api/weather", { cache: "no-store" });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setData(null);
        setError(
          payload.error ||
            "The weather service could not load a forecast right now.",
        );
        setSetupNeeded(payload.code === "NO_API_KEY");
        return;
      }
      setData(payload as WeatherData);
    } catch {
      setData(null);
      setError(
        "Could not reach the weather service. Check your internet connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const live = Boolean(data);
  const view = data ?? fallback;
  const rainy = view.current.rainChance >= 50;

  return (
    <div className="container-width py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-green-700">
            Weather & crop care
          </p>
          <h1 className="mt-2 text-4xl font-black tracking-tight">
            Plan around the weather
          </h1>
          <p className="mt-3 max-w-2xl leading-7 text-slate-600">
            Live weather for your area with simple farming reminders, powered by
            WeatherAPI.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-bold text-green-800 ring-1 ring-green-200 hover:bg-green-100 disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          <div className="flex items-center gap-2 font-bold">
            <AlertTriangle size={18} /> Live weather unavailable
          </div>
          <p className="mt-2">{error}</p>
          {setupNeeded && (
            <div className="mt-3 rounded-lg bg-white/80 p-3">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                Setup required
              </p>
              <p className="mt-2 text-xs text-slate-600">
                Create a free key at{" "}
                <span className="font-semibold">weatherapi.com</span> and add it
                to <code>.env</code>:
              </p>
              <pre className="mt-2 overflow-x-auto rounded-md bg-slate-900 p-2 text-[11px] text-green-200">
                WEATHERAPI_KEY=your_key_here
              </pre>
            </div>
          )}
          <p className="mt-2 text-xs text-slate-600">
            Showing sample values below until the live feed is available.
          </p>
        </div>
      )}

      <div className="mt-8 grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
        <div className="rounded-[26px] bg-gradient-to-br from-green-800 to-green-600 p-7 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-100">
                {loading ? "Loading live weather…" : view.location}
                {live && (
                  <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    Live
                  </span>
                )}
              </p>
              <h2 className="mt-1 text-2xl font-extrabold">
                Today&apos;s overview
              </h2>
            </div>
            {loading ? (
              <Loader2 className="animate-spin" size={38} />
            ) : (
              <CloudSun size={38} />
            )}
          </div>
          <div className="mt-8 flex items-center gap-6">
            <span className="text-7xl">{view.current.icon}</span>
            <div>
              <p className="text-6xl font-black">{view.current.temp}°</p>
              <p className="mt-1 text-green-100">{view.current.condition}</p>
              <p className="text-xs text-green-200">
                Feels like {view.current.feelsLike}°
              </p>
            </div>
          </div>
          <div className="mt-8 grid grid-cols-3 gap-3">
            {[
              {
                icon: Wind,
                label: "Wind",
                value: `${view.current.wind} km/h`,
              },
              {
                icon: Droplets,
                label: "Humidity",
                value: `${view.current.humidity}%`,
              },
              {
                icon: CloudRain,
                label: "Rain chance",
                value: `${view.current.rainChance}%`,
              },
            ].map((x) => (
              <div className="rounded-2xl bg-white/10 p-3" key={x.label}>
                <x.icon size={18} />
                <p className="mt-3 text-xs text-green-100">{x.label}</p>
                <b className="mt-1 block text-sm">{x.value}</b>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-6">
          <h2 className="text-xl font-extrabold">5-day outlook</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {view.days.map((d) => (
              <div
                className="flex items-center justify-between py-3"
                key={d.label}
              >
                <span className="w-20 text-sm font-semibold">{d.label}</span>
                <span className="text-2xl">{d.icon}</span>
                <span className="flex-1 pl-3 text-sm text-slate-500">
                  {d.condition}
                </span>
                <b>{d.high}°</b>
                <span className="w-10 text-right text-sm text-slate-400">
                  {d.low}°
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-7 grid gap-4 md:grid-cols-2">
        <div className="card p-6">
          <div className="flex items-center gap-2 text-green-800">
            <Sprout />
            <h2 className="font-extrabold">Crop care suggestion</h2>
          </div>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            {rainy
              ? "Rain is likely soon. Check field drainage, delay spraying and avoid unnecessary irrigation. Adjust this advice to your crop stage and local conditions."
              : "Little rain is expected. Check soil moisture and irrigate early in the morning or late afternoon to reduce water loss. Adjust this advice to your crop stage and local conditions."}
          </p>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-2 text-amber-700">
            <AlertCircle />
            <h2 className="font-extrabold">Weather data notice</h2>
          </div>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            {live
              ? "Live readings are provided by WeatherAPI. Forecasts can change, so verify official warnings before making important farm decisions."
              : "These are sample values, not a live forecast. Add a WeatherAPI key to show live weather. Verify official forecasts before making farm decisions."}
          </p>
        </div>
      </div>
    </div>
  );
}
