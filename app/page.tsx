import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CloudSun,
  Leaf,
  ShoppingBasket,
  Stethoscope,
  Sprout,
  ShieldCheck,
  Users,
} from "lucide-react";
import { products } from "@/data/demo";

const features = [
  {
    icon: Stethoscope,
    title: "AI Plant Doctor",
    desc: "Upload a crop photo to explore possible disease symptoms and next steps.",
    href: "/disease-detection",
    tag: "Smart diagnosis",
  },
  {
    icon: CloudSun,
    title: "Weather guidance",
    desc: "Check a sample local forecast and practical crop-care reminders.",
    href: "/weather",
    tag: "Plan your day",
  },
  {
    icon: ShoppingBasket,
    title: "Farmer marketplace",
    desc: "Discover fresh produce and agricultural supplies directly from sellers.",
    href: "/marketplace",
    tag: "Buy & sell",
  },
  {
    icon: Users,
    title: "Expert consultation",
    desc: "Find agricultural specialists and send them your farming questions.",
    href: "/experts",
    tag: "Get guidance",
  },
];
export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-[#eaf4e9]">
        <div className="container-width grid min-h-[560px] items-center gap-10 py-16 lg:grid-cols-[1.05fr_.95fr]">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-wider text-green-800">
              <Sprout size={15} /> Growing a smarter Bangladesh
            </span>
            <h1 className="mt-6 max-w-2xl text-5xl font-black leading-[1.06] tracking-[-.055em] text-green-950 sm:text-6xl">
              A better harvest starts with{" "}
              <span className="text-green-700">better decisions.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              One helpful place for farmers to understand crop health, check
              market prices, connect with buyers and learn from agriculture
              experts.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/dashboard" className="btn-primary">
                Explore platform <ArrowRight size={17} />
              </Link>
              <Link href="/marketplace" className="btn-light">
                Visit marketplace
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-7 text-sm text-slate-600">
              <span className="flex items-center gap-2">
                <ShieldCheck size={17} className="text-green-700" />{" "}
                Farmer-first tools
              </span>
              <span className="flex items-center gap-2">
                <Leaf size={17} className="text-green-700" /> Practical guidance
              </span>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-5 rounded-[42px] bg-green-200/60 blur-2xl" />
            <div className="relative overflow-hidden rounded-[34px] border-[9px] border-white shadow-2xl">
              <div className="grid aspect-[4/3] place-items-center bg-gradient-to-br from-[#b7d8a9] via-[#83b56d] to-[#356e45]">
                <div
                  className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      "linear-gradient(135deg,transparent 45%,#fff 46%,transparent 47%)",
                    backgroundSize: "45px 45px",
                  }}
                />
                <div className="relative text-center text-white">
                  <div className="text-8xl drop-shadow-lg">🌾</div>
                  <p className="mt-3 text-2xl font-black drop-shadow">
                    Farming forward
                  </p>
                  <p className="mt-1 text-sm text-white/90">
                    Knowledge • Technology • Community
                  </p>
                </div>
              </div>
              <div className="absolute bottom-4 left-4 right-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/95 p-4 shadow-lg">
                  <p className="text-xs text-slate-500">Today’s crop tip</p>
                  <p className="mt-1 text-sm font-bold text-green-900">
                    Check field drainage
                  </p>
                </div>
                <div className="rounded-2xl bg-white/95 p-4 shadow-lg">
                  <p className="text-xs text-slate-500">Market snapshot</p>
                  <p className="mt-1 text-sm font-bold text-green-900">
                    Local prices at a glance
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="container-width py-20">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-sm font-bold uppercase tracking-[.18em] text-green-700">
              Everything in one place
            </p>
            <h2 className="section-title mt-3">
              Tools for every growing season
            </h2>
            <p className="mt-3 max-w-xl leading-7 text-slate-600">
              From the first seed to the final sale, KrishiBondhu brings useful
              agriculture services together.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="hidden items-center gap-2 font-bold text-green-800 sm:flex"
          >
            Open dashboard <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <Link
              key={f.title}
              href={f.href}
              className="card group p-6 transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-green-50 text-green-700">
                  <f.icon size={23} />
                </span>
                <ArrowUpRight className="text-slate-300 transition group-hover:text-green-700" />
              </div>
              <p className="mt-6 text-xs font-bold uppercase tracking-wider text-green-700">
                {f.tag}
              </p>
              <h3 className="mt-2 text-xl font-extrabold">{f.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-500">{f.desc}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="bg-white py-16">
        <div className="container-width grid items-center gap-10 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-[.18em] text-green-700">
              Fresh from the farm
            </p>
            <h2 className="section-title mt-3">Explore the marketplace</h2>
            <p className="mt-3 leading-7 text-slate-600">
              A simple demo marketplace showing how farmers can list products
              and buyers can discover local produce.
            </p>
            <Link href="/marketplace" className="btn-primary mt-6">
              Browse products <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {products.slice(0, 3).map((p) => (
              <div key={p.id} className="card overflow-hidden">
                <div
                  className={`grid aspect-[4/3] place-items-center text-6xl ${p.color}`}
                >
                  {p.emoji}
                </div>
                <div className="p-4">
                  <p className="font-bold">{p.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{p.location}</p>
                  <p className="mt-3 font-black text-green-800">
                    ৳{p.price}
                    <span className="text-xs font-medium text-slate-500">
                      {" "}
                      / {p.unit}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="container-width py-20">
        <div className="rounded-[28px] bg-green-900 px-7 py-12 text-center text-white sm:px-14">
          <p className="text-sm font-bold uppercase tracking-[.18em] text-green-200">
            For farmers, buyers and experts
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-black tracking-tight sm:text-4xl">
            Let’s grow a stronger farming community together.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-green-100/75">
            Start exploring the demo platform and see how connected agriculture
            can work.
          </p>
          <Link
            href="/dashboard"
            className="mt-7 inline-flex rounded-full bg-white px-6 py-3 font-bold text-green-900"
          >
            Go to dashboard <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </>
  );
}
