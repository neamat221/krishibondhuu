import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BASE_URL = "https://api.weatherapi.com/v1";

const DEFAULT_LOCATION = "Dhaka, Bangladesh";

const iconEmoji: Record<number, string> = {
  1000: "☀️", // Sunny / Clear
  1003: "🌤️", // Partly cloudy
  1006: "⛅", // Cloudy
  1009: "☁️", // Overcast
  1030: "🌫️", // Mist
  1036: "🌫️", // Smoky haze
  1063: "🌦️", // Patchy rain possible
  1066: "❄️", // Patchy snow possible
  1069: "🌨️", // Patchy sleet possible
  1072: "🌧️", // Patchy freezing drizzle possible
  1087: "⛈️", // Thundery outbreaks possible
  1114: "🌨️", // Blowing snow
  1117: "❄️", // Blizzard
  1135: "🌫️", // Fog
  1147: "🌫️", // Freezing fog
  1150: "🌦️", // Patchy light drizzle
  1153: "🌦️", // Light drizzle
  1168: "🌧️", // Freezing drizzle
  1171: "🌧️", // Heavy freezing drizzle
  1180: "🌦️", // Patchy light rain
  1183: "🌧️", // Light rain
  1186: "🌧️", // Moderate rain at times
  1189: "🌧️", // Moderate rain
  1192: "🌧️", // Heavy rain at times
  1195: "🌧️", // Heavy rain
  1198: "🌧️", // Light freezing rain
  1201: "🌧️", // Moderate or heavy freezing rain
  1204: "🌨️", // Light sleet
  1207: "🌨️", // Moderate or heavy sleet
  1210: "❄️", // Patchy light snow
  1213: "❄️", // Light snow
  1216: "❄️", // Patchy moderate snow
  1219: "❄️", // Moderate snow
  1222: "❄️", // Patchy heavy snow
  1225: "❄️", // Heavy snow
  1237: "❄️", // Ice pellets
  1240: "🌦️", // Light rain shower
  1243: "🌧️", // Moderate or heavy rain shower
  1246: "🌧️", // Torrential rain shower
  1249: "🌨️", // Light sleet showers
  1252: "🌨️", // Moderate or heavy sleet showers
  1255: "🌨️", // Light snow showers
  1258: "🌨️", // Moderate or heavy snow showers
  1261: "🌦️", // Patchy light rain with thunder
  1264: "🌧️", // Moderate or heavy rain with thunder
  1273: "⛈️", // Patchy light rain with thunder
  1276: "⛈️", // Moderate or heavy rain with thunder
  1279: "⛈️", // Patchy light snow with thunder
  1282: "⛈️", // Moderate or heavy snow with thunder
};

type WaLoc = {
  name?: string;
  region?: string;
  country?: string;
};

type WaCondition = { text?: string; code?: number };

type WaCurrent = {
  temp_c?: number;
  feelslike_c?: number;
  humidity?: number;
  wind_kph?: number;
  condition?: WaCondition;
};

type WaDay = {
  maxtemp_c?: number;
  mintemp_c?: number;
  daily_chance_of_rain?: number;
  condition?: WaCondition;
};

type WaForecastDay = { date?: string; day?: WaDay };

type WaForecast = { forecastday?: WaForecastDay[] };

type WaResponse = {
  location?: WaLoc;
  current?: WaCurrent;
  forecast?: WaForecast;
  error?: { code?: number; message?: string };
};

function emojiFor(code?: number): string {
  if (typeof code !== "number") return "🌤️";
  return iconEmoji[code] ?? "🌤️";
}

function capitalize(text?: string, fallback = "Clear"): string {
  if (!text) return fallback;
  return text.replace(/^\w/, (c) => c.toUpperCase());
}

function weekday(dateKey: string): string {
  const date = new Date(`${dateKey}T12:00:00Z`);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    timeZone: "UTC",
  }).format(date);
}

export async function GET(request: Request) {
  const apiKey = process.env.WEATHERAPI_KEY;

  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Weather is not configured yet. Add WEATHERAPI_KEY to .env and restart the server. Get a free key at weatherapi.com.",
        code: "NO_API_KEY",
      },
      { status: 503 },
    );
  }

  const location =
    new URL(request.url).searchParams.get("q")?.trim() || DEFAULT_LOCATION;

  try {
    const query = `key=${apiKey}&q=${encodeURIComponent(location)}&days=5&aqi=no`;
    const res = await fetch(`${BASE_URL}/forecast.json?${query}`, {
      cache: "no-store",
    });

    if (!res.ok) {
      const details = await res.text();
      console.error("WeatherAPI request failed:", details);
      const unauthorized = res.status === 401 || res.status === 403;
      return NextResponse.json(
        {
          error: unauthorized
            ? "The weather service rejected the API key. Check WEATHERAPI_KEY in .env."
            : "The weather service could not load a forecast right now. Please try again shortly.",
          code: unauthorized ? "BAD_API_KEY" : "UPSTREAM_ERROR",
        },
        { status: unauthorized ? 503 : 502 },
      );
    }

    const data = (await res.json()) as WaResponse;
    const forecastDays = data.forecast?.forecastday ?? [];
    const today = forecastDays[0]?.day;

    const days = forecastDays.slice(0, 5).map((item, index) => ({
      label:
        index === 0
          ? "Today"
          : item.date
            ? weekday(item.date)
            : `Day ${index + 1}`,
      condition: capitalize(item.day?.condition?.text),
      icon: emojiFor(item.day?.condition?.code),
      high: Math.round(item.day?.maxtemp_c ?? 0),
      low: Math.round(item.day?.mintemp_c ?? 0),
      rainChance: Math.round(item.day?.daily_chance_of_rain ?? 0),
    }));

    const current = data.current;
    const country = data.location?.country;

    return NextResponse.json({
      location:
        [data.location?.name, country].filter(Boolean).join(", ") ||
        "Dhaka, Bangladesh",
      current: {
        temp: Math.round(current?.temp_c ?? 0),
        feelsLike: Math.round(current?.feelslike_c ?? 0),
        condition: capitalize(current?.condition?.text),
        icon: emojiFor(current?.condition?.code),
        humidity: Math.round(current?.humidity ?? 0),
        wind: Math.round(current?.wind_kph ?? 0),
        rainChance: Math.round(today?.daily_chance_of_rain ?? 0),
      },
      days,
      provider: "weatherapi",
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Weather route error:", error);
    return NextResponse.json(
      {
        error:
          "Something went wrong while loading the weather. Please try again.",
      },
      { status: 500 },
    );
  }
}
