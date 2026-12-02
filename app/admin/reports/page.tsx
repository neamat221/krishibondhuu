"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BarChart3,
  ClipboardList,
  Download,
  Tractor,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import {
  platformStats,
  revenueByMonth,
  salesByCategory,
  topProducts,
} from "@/data/admin";
import {
  PageHeader,
  Panel,
  StatCard,
  TableShell,
  Td,
  Th,
} from "@/components/admin/ui";
import { notify } from "@/lib/admin-toast";

const pieColors = ["#176b45", "#3f8f66", "#7fb88f", "#b9d8c1", "#e2efe4"];

const userMix = [
  { name: "Farmers", value: platformStats.farmers },
  { name: "Buyers", value: platformStats.buyers },
  { name: "Experts", value: platformStats.experts },
];

const userColors = ["#176b45", "#7fb88f", "#d9a441"];

export default function AdminReportsPage() {
  const averageOrder = Math.round(platformStats.revenue / platformStats.orders);

  const exportReport = () => {
    const header = "Month,Revenue (BDT),Orders\n";
    const rows = revenueByMonth
      .map((row) => `${row.month},${row.revenue},${row.orders}`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "krishibondhu-sales-report.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    notify("Sales report downloaded");
  };

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Business intelligence"
        title="Reports & analytics"
        description="Understand sales performance, popular products and platform growth."
        action={
          <button type="button" onClick={exportReport} className="btn-primary text-sm">
            <Download size={15} /> Export report
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Wallet} label="Total revenue" value={`৳${(platformStats.revenue / 1000000).toFixed(2)}M`} hint="+14.2% vs last month" />
        <StatCard icon={ClipboardList} label="Total orders" value={platformStats.orders.toLocaleString("en-BD")} hint="All time orders" />
        <StatCard icon={TrendingUp} label="Average order value" value={`৳${averageOrder.toLocaleString("en-BD")}`} hint="Revenue per order" />
        <StatCard icon={Users} label="Registered users" value={(platformStats.farmers + platformStats.buyers + platformStats.experts).toLocaleString("en-BD")} hint="Farmers, buyers and experts" />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Monthly revenue" description="Sales revenue trend over 6 months">
          <div className="h-[300px] w-full p-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueByMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2ee" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748b" }} tickFormatter={(value: number) => `${value / 1000}k`} />
                <Tooltip
                  formatter={(value: number) => [`৳${value.toLocaleString("en-BD")}`, "Revenue"]}
                  contentStyle={{ borderRadius: 12, border: "1px solid #e2ece3", fontSize: 12 }}
                />
                <Line type="monotone" dataKey="revenue" stroke="#176b45" strokeWidth={2.5} dot={{ r: 4, fill: "#176b45" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Order volume" description="Number of orders completed per month">
          <div className="h-[300px] w-full p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueByMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2ee" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
                <Tooltip
                  formatter={(value: number) => [value, "Orders"]}
                  contentStyle={{ borderRadius: 12, border: "1px solid #e2ece3", fontSize: 12 }}
                />
                <Bar dataKey="orders" fill="#7fb88f" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Popular products" description="Best selling marketplace products">
          <TableShell>
            <thead>
              <tr>
                <Th>Product</Th>
                <Th>Units sold</Th>
                <Th>Revenue</Th>
                <Th>Performance</Th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((product) => (
                <tr key={product.name} className="hover:bg-green-50/40">
                  <Td className="font-bold text-slate-900">{product.name}</Td>
                  <Td className="text-slate-600">{product.sold}</Td>
                  <Td className="font-bold text-green-800">
                    ৳{product.revenue.toLocaleString("en-BD")}
                  </Td>
                  <Td>
                    <div className="h-1.5 w-28 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-green-600"
                        style={{ width: `${(product.sold / topProducts[0].sold) * 100}%` }}
                      />
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        </Panel>

        <Panel title="User mix" description="Registered accounts by role">
          <div className="h-[280px] w-full p-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={userMix} dataKey="value" nameKey="name" innerRadius={60} outerRadius={92} paddingAngle={3}>
                  {userMix.map((entry, index) => (
                    <Cell key={entry.name} fill={userColors[index % userColors.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number, name: string) => [value.toLocaleString("en-BD"), name]}
                  contentStyle={{ borderRadius: 12, border: "1px solid #e2ece3", fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <Panel title="Category performance" description="Share of marketplace sales by category">
        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-5">
          {salesByCategory.map((category, index) => (
            <div key={category.name} className="rounded-2xl border border-slate-100 p-4">
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: pieColors[index % pieColors.length] }}
                />
                <p className="text-sm font-bold text-slate-700">{category.name}</p>
              </div>
              <p className="mt-2 text-2xl font-black text-slate-950">{category.value}%</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-green-700"
                  style={{ width: `${category.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Platform highlights" description="Signals worth acting on this week">
        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Tractor, label: "Farmer growth", value: "+124", hint: "New farmers this month" },
            { icon: TrendingUp, label: "Conversion rate", value: "3.8%", hint: "Visitors who ordered" },
            { icon: BarChart3, label: "Repeat buyers", value: "42%", hint: "Buyers with 2+ orders" },
            { icon: ClipboardList, label: "Returning rate", value: "1.2%", hint: "Orders returned" },
          ].map((item) => (
            <div key={item.label} className="flex items-start gap-3 rounded-2xl bg-green-50/60 p-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-green-700 shadow-sm">
                <item.icon size={17} />
              </span>
              <div>
                <p className="text-lg font-black text-slate-950">{item.value}</p>
                <p className="text-sm font-semibold text-slate-700">{item.label}</p>
                <p className="mt-0.5 text-xs text-slate-400">{item.hint}</p>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
