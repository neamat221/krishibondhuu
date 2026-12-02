"use client";

import { useMemo, useState } from "react";
import {
  ClipboardList,
  CreditCard,
  Eye,
  Truck,
  Wallet,
  CheckCircle2,
  PackageCheck,
} from "lucide-react";
import {
  adminOrders,
  orderStatuses,
  type AdminOrder,
  type OrderStatus,
} from "@/data/admin";
import {
  PageHeader,
  Panel,
  StatCard,
  StatusBadge,
  TableShell,
  Td,
  Th,
} from "@/components/admin/ui";
import { AdminModal } from "@/components/admin/modal";
import { notify } from "@/lib/admin-toast";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>(adminOrders);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [viewOrder, setViewOrder] = useState<AdminOrder | null>(null);

  const filtered = useMemo(
    () =>
      orders.filter(
        (order) =>
          (status === "All" || order.status === status) &&
          `${order.id} ${order.buyer} ${order.seller} ${order.items}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [orders, status, search],
  );

  const count = (...values: OrderStatus[]) =>
    orders.filter((order) => values.includes(order.status)).length;

  const revenue = orders
    .filter((order) => order.status === "Delivered")
    .reduce((sum, order) => sum + order.total, 0);

  const updateStatus = (id: string, next: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === id ? { ...order, status: next } : order,
      ),
    );
    notify(`Order ${id} marked ${next}`, next === "Cancelled" ? "warning" : "success");
  };

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Fulfilment"
        title="Order management"
        description="Track marketplace orders, update delivery status and review payment information."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard icon={ClipboardList} label="Total orders" value={orders.length} hint="All time" />
        <StatCard icon={Truck} label="In progress" value={count("Pending", "Processing")} hint="Pending or processing" />
        <StatCard icon={PackageCheck} label="Shipped" value={count("Shipped")} hint="On the way" />
        <StatCard icon={CheckCircle2} label="Delivered" value={count("Delivered")} hint="Completed orders" />
        <StatCard
          icon={Wallet}
          label="Delivered revenue"
          value={`৳${revenue.toLocaleString("en-BD")}`}
          hint="From delivered orders"
        />
      </div>

      <Panel
        title="Orders"
        description="Update delivery status directly from the table"
        action={
          <div className="flex flex-wrap gap-2">
            <input
              className="admin-filter w-56"
              placeholder="Search orders..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <select
              className="admin-filter"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              aria-label="Filter by order status"
            >
              {["All", ...orderStatuses].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
        }
      >
        <TableShell>
          <thead>
            <tr>
              <Th>Order</Th>
              <Th>Buyer / items</Th>
              <Th>Seller</Th>
              <Th>Total</Th>
              <Th>Payment</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => (
              <tr key={order.id} className="hover:bg-green-50/40">
                <Td>
                  <span className="font-bold text-slate-900">{order.id}</span>
                  <span className="block text-xs text-slate-400">{order.date}</span>
                </Td>
                <Td>
                  <span className="font-semibold text-slate-700">{order.buyer}</span>
                  <span className="block max-w-[220px] text-xs text-slate-400">
                    {order.items}
                  </span>
                </Td>
                <Td className="text-slate-500">{order.seller}</Td>
                <Td className="whitespace-nowrap font-bold text-green-800">
                  ৳{order.total.toLocaleString("en-BD")}
                </Td>
                <Td>
                  <span className="inline-flex items-center gap-1 text-slate-600">
                    <CreditCard size={13} /> {order.payment}
                  </span>
                  <span className="mt-1 block text-xs text-slate-400">
                    {order.status === "Pending" || order.status === "Cancelled"
                      ? "Payment pending"
                      : "Payment received"}
                  </span>
                </Td>
                <Td><StatusBadge status={order.status} /></Td>
                <Td>
                  <div className="flex items-center gap-1.5">
                    <select
                      className="admin-filter !py-1.5 !text-xs"
                      value={order.status}
                      onChange={(event) =>
                        updateStatus(order.id, event.target.value as OrderStatus)
                      }
                      aria-label={`Update status for ${order.id}`}
                    >
                      {orderStatuses.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setViewOrder(order)}
                      className="admin-action admin-action-slate"
                    >
                      <Eye size={12} /> View
                    </button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableShell>
        {filtered.length === 0 && (
          <p className="p-10 text-center text-sm text-slate-500">
            No orders match your filters.
          </p>
        )}
      </Panel>

      <AdminModal
        open={Boolean(viewOrder)}
        title={viewOrder ? `Order ${viewOrder.id}` : "Order details"}
        description="Complete order and payment information"
        onClose={() => setViewOrder(null)}
        footer={
          <button type="button" className="btn-light" onClick={() => setViewOrder(null)}>
            Close
          </button>
        }
      >
        {viewOrder && (
          <dl className="grid gap-3 text-sm">
            {[
              ["Buyer", viewOrder.buyer],
              ["Seller", viewOrder.seller],
              ["Items", viewOrder.items],
              ["Delivery address", viewOrder.address],
              ["Order date", viewOrder.date],
              ["Payment method", viewOrder.payment],
              ["Order total", `৳${viewOrder.total.toLocaleString("en-BD")}`],
            ].map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="shrink-0 text-slate-500">{label}</dt>
                <dd className="text-right font-semibold text-slate-800">{value}</dd>
              </div>
            ))}
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Delivery status</dt>
              <dd><StatusBadge status={viewOrder.status} /></dd>
            </div>
          </dl>
        )}
      </AdminModal>
    </div>
  );
}
