"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  Bug,
  ClipboardList,
  MessagesSquare,
  Package,
  Tractor,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  adminActivities,
  adminOrders,
  platformStats,
  revenueByMonth,
  revenueByYear,
  salesByCategory,
} from "@/data/admin";
import {
  Panel,
  PageHeader,
  StatCard,
  StatusBadge,
  TableShell,
  Td,
  Th,
} from "@/components/admin/ui";

const activityIcons: Record<string, LucideIcon> = {
  farmer: Tractor,
  product: Package,
  order: ClipboardList,
  complaint: MessagesSquare,
  expert: UserCheck,
  disease: Bug,
};

const pieColors = ["#176b45", "#3f8f66", "#7fb88f", "#b9d8c1", "#e2efe4"];

export default function AdminDashboardPage() {
  const [revenueRange, setRevenueRange] = useState<"monthly" | "yearly">("monthly");
  const revenueData = revenueRange === "yearly" ? revenueByYear : revenueByMonth;
  const revenueDescription =
    revenueRange === "yearly"
      ? "Yearly sales revenue overview"
      : "Monthly sales revenue for the last 6 months";
  const stats = [
    {
      label: "Total farmers",
      value: platformStats.farmers.toLocaleString("en-BD"),
      hint: "12 joined this week",
      icon: Tractor,
    },
    {
      label: "Total buyers",
      value: platformStats.buyers.toLocaleString("en-BD"),
      hint: "38 joined this week",
      icon: Users,
    },
    {
      label: "Experts",
      value: platformStats.experts,
      hint: "5 pending verification",
      icon: UserCheck,
    },
    {
      label: "Products",
      value: platformStats.products,
      hint: "18 pending approval",
      icon: Package,
    },
    {
      label: "Orders",
      value: platformStats.orders.toLocaleString("en-BD"),
      hint: "64 waiting to ship",
      icon: ClipboardList,
    },
    {
      label: "Revenue",
      value: `৳${(platformStats.revenue / 1000000).toFixed(2)}M`,
      hint: "+14.2% vs last month",
      icon: Wallet,
    },
  ];

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Overview"
        title="Platform dashboard"
        description="A full view of users, listings, orders and platform health across KrishiBondhu."
        action={
          <Link href="/admin/reports" className="btn-primary text-sm">
            <BarChart3 size={16} /> View reports
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <Panel
          title="Revenue overview"
          description={revenueDescription}
          action={
            <div className="flex items-center gap-2">
              <select
                value={revenueRange}
                onChange={(e) => setRevenueRange(e.target.value as "monthly" | "yearly")}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-green-500"
                aria-label="Revenue range"
              >
                <option value="monthly">Last 6 months</option>
                <option value="yearly">Yearly</option>
              </select>
              <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-800">
                <TrendingUp size={13} /> +14.2%
              </span>
            </div>
          }
        >
          <div className="h-[280px] w-full p-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#176b45" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#176b45" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2ee" />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: "#64748b" }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  tickFormatter={(value: number) => `${value / 1000}k`}
                />
                <Tooltip
                  formatter={(value: number) => [
                    `৳${value.toLocaleString("en-BD")}`,
                    "Revenue",
                  ]}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #e2ece3",
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#176b45"
                  strokeWidth={2.5}
                  fill="url(#revenueFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel
          title="Sales by category"
          description="Share of total marketplace sales"
        >
          <div className="w-full p-4">
            <div className="h-[215px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={salesByCategory}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={62}
                    outerRadius={92}
                    paddingAngle={3}
                  >
                    {salesByCategory.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={pieColors[index % pieColors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      `${value}%`,
                      name,
                    ]}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #e2ece3",
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
              {salesByCategory.map((item, index) => (
                <span
                  key={item.name}
                  className="flex items-center gap-2 text-slate-500"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: pieColors[index % pieColors.length] }}
                  />
                  {item.name} · {item.value}%
                </span>
              ))}
            </div>
          </div>
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Panel
          title="Recent orders"
          description="Latest marketplace transactions"
          action={
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-sm font-bold text-green-800"
            >
              View all <ArrowUpRight size={15} />
            </Link>
          }
        >
          <TableShell>
            <thead>
              <tr>
                <Th>Order</Th>
                <Th>Buyer</Th>
                <Th>Total</Th>
                <Th>Payment</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {adminOrders.slice(0, 5).map((order) => (
                <tr key={order.id}>
                  <Td>
                    <span className="font-bold text-slate-900">{order.id}</span>
                    <span className="block text-xs text-slate-400">
                      {order.date}
                    </span>
                  </Td>
                  <Td>
                    <span className="font-semibold text-slate-700">
                      {order.buyer}
                    </span>
                    <span className="block text-xs text-slate-400">
                      {order.items}
                    </span>
                  </Td>
                  <Td className="font-bold text-green-800">
                    ৳{order.total.toLocaleString("en-BD")}
                  </Td>
                  <Td className="text-slate-500">{order.payment}</Td>
                  <Td>
                    <StatusBadge status={order.status} />
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        </Panel>

        <Panel
          title="Recent activity"
          description="What is happening on the platform"
        >
          <div className="divide-y divide-slate-100">
            {adminActivities.map((activity) => {
              const Icon = activityIcons[activity.type] ?? ClipboardList;
              return (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 px-5 py-4"
                >
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-green-50 text-green-700">
                    <Icon size={15} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-5 text-slate-700">
                      {activity.text}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {activity.time}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>
    </div>
  );
}
