import { TrendingUp, Tag, Info } from "lucide-react";
import { prices } from "@/data/demo";
export default function PricesPage() {
  return (
    <div className="container-width py-10">
      <p className="text-sm font-bold uppercase tracking-widest text-green-700">
        Know before you buy
      </p>
      <h1 className="mt-2 text-4xl font-black tracking-tight">
        Seed & fertilizer prices
      </h1>
      <p className="mt-3 max-w-2xl leading-7 text-slate-600">
        Compare sample price ranges for common agricultural inputs. Prices are
        illustrative and should be replaced with verified local market data.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <Tag className="text-green-700" />
          <p className="mt-3 text-sm text-slate-500">Products tracked</p>
          <p className="mt-1 text-3xl font-black">06</p>
        </div>
        <div className="card p-5">
          <TrendingUp className="text-green-700" />
          <p className="mt-3 text-sm text-slate-500">Price range</p>
          <p className="mt-1 text-3xl font-black">৳65–1,350</p>
        </div>
        <div className="card p-5">
          <Info className="text-green-700" />
          <p className="mt-3 text-sm text-slate-500">Data status</p>
          <p className="mt-1 text-xl font-black">Demo values</p>
        </div>
      </div>
      <div className="card mt-7 overflow-hidden">
        <div className="border-b border-slate-100 p-5">
          <h2 className="text-xl font-extrabold">Market price comparison</h2>
          <p className="mt-1 text-sm text-slate-500">
            Illustrative BDT ranges by product unit
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-green-50 text-xs uppercase tracking-wider text-green-900">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">Category</th>
                <th className="p-4">Unit</th>
                <th className="p-4">Low price</th>
                <th className="p-4">High price</th>
                <th className="p-4">Trend</th>
              </tr>
            </thead>
            <tbody>
              {prices.map((p) => (
                <tr key={p.item} className="border-t border-slate-100">
                  <td className="p-4 font-bold">{p.item}</td>
                  <td className="p-4 text-slate-500">{p.type}</td>
                  <td className="p-4 text-slate-500">{p.unit}</td>
                  <td className="p-4 font-bold text-green-800">
                    ৳{p.low.toLocaleString("en-BD")}
                  </td>
                  <td className="p-4 font-bold">
                    ৳{p.high.toLocaleString("en-BD")}
                  </td>
                  <td className="p-4">
                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-800">
                      {p.trend}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="mt-5 text-xs text-slate-400">
        For production, show source, district, market date and last-updated
        timestamp for every price.
      </p>
    </div>
  );
}
