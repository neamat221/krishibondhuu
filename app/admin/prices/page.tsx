"use client";

import { useMemo, useState } from "react";
import {
  BarChart3,
  Pencil,
  Plus,
  Tag,
  Trash2,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { prices as demoPrices } from "@/data/demo";
import {
  PageHeader,
  Panel,
  StatCard,
  TableShell,
  Td,
  Th,
} from "@/components/admin/ui";
import { AdminModal } from "@/components/admin/modal";
import { confirmAction, notify } from "@/lib/admin-toast";

type AdminPrice = {
  id: number;
  item: string;
  type: string;
  unit: string;
  low: number;
  high: number;
  trend: string;
};

const initialPrices: AdminPrice[] = demoPrices.map((price, index) => ({
  id: index + 1,
  ...price,
}));

const priceTypes = ["Fertilizer", "Seed", "Pesticide", "Equipment"];

export default function AdminPricesPage() {
  const [items, setItems] = useState<AdminPrice[]>(initialPrices);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState({
    item: "",
    type: "Fertilizer",
    unit: "kg",
    low: "",
    high: "",
    trend: "Stable",
  });

  const chartData = useMemo(
    () =>
      items.map((item) => ({
        name: item.item.replace(" fertilizer", "").replace(" seed", ""),
        Low: item.low,
        High: item.high,
      })),
    [items],
  );

  const averageSpread = useMemo(() => {
    if (items.length === 0) return 0;
    const total = items.reduce((sum, item) => sum + (item.high - item.low), 0);
    return Math.round(total / items.length);
  }, [items]);

  const highest = items.reduce<AdminPrice | null>(
    (top, item) => (top === null || item.high > top.high ? item : top),
    null,
  );

  const openNew = () => {
    setEditingId(null);
    setDraft({ item: "", type: "Fertilizer", unit: "kg", low: "", high: "", trend: "Stable" });
    setShowForm(true);
  };

  const openEdit = (item: AdminPrice) => {
    setEditingId(item.id);
    setDraft({
      item: item.item,
      type: item.type,
      unit: item.unit,
      low: String(item.low),
      high: String(item.high),
      trend: item.trend,
    });
    setShowForm(true);
  };

  const savePrice = (event: React.FormEvent) => {
    event.preventDefault();
    const low = Number(draft.low);
    const high = Number(draft.high);
    if (!draft.item.trim() || !Number.isFinite(low) || !Number.isFinite(high)) {
      notify("Enter a product name and valid price range", "warning");
      return;
    }
    if (low < 0 || high < low) {
      notify("High price must be greater than or equal to low price", "warning");
      return;
    }
    if (editingId !== null) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? { ...item, item: draft.item.trim(), type: draft.type, unit: draft.unit, low, high, trend: draft.trend }
            : item,
        ),
      );
      notify("Price updated");
    } else {
      setItems((prev) => [
        { id: Date.now(), item: draft.item.trim(), type: draft.type, unit: draft.unit, low, high, trend: draft.trend },
        ...prev,
      ]);
      notify("Price added");
    }
    setShowForm(false);
  };

  const removePrice = async (item: AdminPrice) => {
    const confirmed = await confirmAction(
      "Delete price entry?",
      `${item.item} will be removed from price tracking.`,
      "Delete",
    );
    if (!confirmed) return;
    setItems((prev) => prev.filter((entry) => entry.id !== item.id));
    notify("Price entry deleted", "warning");
  };

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Input prices"
        title="Seed & fertilizer prices"
        description="Add, update and compare fertilizer and seed price ranges for farmers."
        action={
          <button type="button" onClick={openNew} className="btn-primary text-sm">
            <Plus size={15} /> Add price
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Tag} label="Products tracked" value={items.length} hint="Seed and fertilizer items" />
        <StatCard icon={TrendingUp} label="Stable prices" value={items.filter((item) => item.trend === "Stable").length} hint="No recent movement" />
        <StatCard icon={BarChart3} label="Average spread" value={`৳${averageSpread.toLocaleString("en-BD")}`} hint="Between low and high" />
        <StatCard icon={Wallet} label="Highest range" value={highest ? `৳${highest.high.toLocaleString("en-BD")}` : "—"} hint={highest?.item ?? "No data"} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Panel
          title="Price comparison"
          description="Low and high price ranges by product"
        >
          <div className="h-[320px] w-full p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2ee" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#64748b" }} tickFormatter={(value: number) => `৳${value}`} />
                <Tooltip
                  formatter={(value: number) => `৳${value.toLocaleString("en-BD")}`}
                  contentStyle={{ borderRadius: 12, border: "1px solid #e2ece3", fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Low" fill="#9ac9a8" radius={[5, 5, 0, 0]} />
                <Bar dataKey="High" fill="#176b45" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel
          title="Price tracking"
          description="Current entries and market trend"
        >
          <TableShell>
            <thead>
              <tr>
                <Th>Product</Th>
                <Th>Unit</Th>
                <Th>Range</Th>
                <Th>Trend</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-green-50/40">
                  <Td>
                    <span className="font-bold text-slate-900">{item.item}</span>
                    <span className="block text-xs text-slate-400">{item.type}</span>
                  </Td>
                  <Td className="text-slate-500">{item.unit}</Td>
                  <Td className="whitespace-nowrap font-bold text-green-800">
                    ৳{item.low.toLocaleString("en-BD")}–{item.high.toLocaleString("en-BD")}
                  </Td>
                  <Td>
                    <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold text-green-800">
                      {item.trend}
                    </span>
                  </Td>
                  <Td>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="admin-action admin-action-blue"
                      >
                        <Pencil size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removePrice(item)}
                        className="admin-action admin-action-red"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        </Panel>
      </div>

      <AdminModal
        open={showForm}
        title={editingId === null ? "Add price entry" : "Update price entry"}
        description="Set the low and high market price range"
        onClose={() => setShowForm(false)}
        footer={
          <>
            <button type="button" className="btn-light" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button type="submit" form="price-form" className="btn-primary">
              {editingId === null ? "Add price" : "Save changes"}
            </button>
          </>
        }
      >
        <form id="price-form" onSubmit={savePrice} className="grid gap-4">
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
            Product name
            <input
              className="field"
              value={draft.item}
              onChange={(event) => setDraft({ ...draft, item: event.target.value })}
              placeholder="e.g. Urea fertilizer"
              required
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Type
              <select
                className="field"
                value={draft.type}
                onChange={(event) => setDraft({ ...draft, type: event.target.value })}
              >
                {priceTypes.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Unit
              <select
                className="field"
                value={draft.unit}
                onChange={(event) => setDraft({ ...draft, unit: event.target.value })}
              >
                {["kg", "50 kg bag", "bag", "pack", "litre", "piece"].map((unit) => (
                  <option key={unit}>{unit}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Low price (BDT)
              <input
                className="field"
                type="number"
                min="0"
                value={draft.low}
                onChange={(event) => setDraft({ ...draft, low: event.target.value })}
                required
              />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              High price (BDT)
              <input
                className="field"
                type="number"
                min="0"
                value={draft.high}
                onChange={(event) => setDraft({ ...draft, high: event.target.value })}
                required
              />
            </label>
          </div>
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
            Trend
            <select
              className="field"
              value={draft.trend}
              onChange={(event) => setDraft({ ...draft, trend: event.target.value })}
            >
              {["Stable", "Varies", "Rising", "Falling"].map((trend) => (
                <option key={trend}>{trend}</option>
              ))}
            </select>
          </label>
        </form>
      </AdminModal>
    </div>
  );
}
