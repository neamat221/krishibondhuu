"use client";

import { useMemo, useState } from "react";
import {
  BadgeCheck,
  Eye,
  MapPin,
  Pencil,
  ShieldOff,
  Sprout,
  Tractor,
} from "lucide-react";
import { adminFarmers, type AdminFarmer } from "@/data/admin";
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

const statuses = ["All", "Verified", "Pending", "Suspended"];

export default function AdminFarmersPage() {
  const [farmers, setFarmers] = useState<AdminFarmer[]>(adminFarmers);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [viewFarmer, setViewFarmer] = useState<AdminFarmer | null>(null);
  const [editFarmer, setEditFarmer] = useState<AdminFarmer | null>(null);
  const [draft, setDraft] = useState({ name: "", phone: "", location: "", crops: "", land: "" });

  const filtered = useMemo(
    () =>
      farmers.filter(
        (farmer) =>
          (status === "All" || farmer.status === status) &&
          `${farmer.name} ${farmer.location} ${farmer.crops}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [farmers, status, search],
  );

  const count = (value: AdminFarmer["status"]) =>
    farmers.filter((farmer) => farmer.status === value).length;

  const setFarmerStatus = (id: number, next: AdminFarmer["status"]) => {
    setFarmers((prev) =>
      prev.map((farmer) =>
        farmer.id === id ? { ...farmer, status: next } : farmer,
      ),
    );
    notify(`Farmer marked ${next}`, next === "Verified" ? "success" : "warning");
  };

  const openEdit = (farmer: AdminFarmer) => {
    setEditFarmer(farmer);
    setDraft({
      name: farmer.name,
      phone: farmer.phone,
      location: farmer.location,
      crops: farmer.crops,
      land: farmer.land,
    });
  };

  const saveFarmer = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editFarmer) return;
    setFarmers((prev) =>
      prev.map((farmer) =>
        farmer.id === editFarmer.id ? { ...farmer, ...draft } : farmer,
      ),
    );
    notify("Farmer profile updated");
    setEditFarmer(null);
  };

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Farmer network"
        title="Farmer management"
        description="Verify farmer identities, maintain profiles and monitor activity across districts."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Tractor} label="Total farmers" value={farmers.length} hint="Registered farmers" />
        <StatCard icon={BadgeCheck} label="Verified" value={count("Verified")} hint="Identity checked" />
        <StatCard icon={Sprout} label="Pending" value={count("Pending")} hint="Documents to review" />
        <StatCard icon={ShieldOff} label="Suspended" value={count("Suspended")} hint="Temporarily restricted" />
      </div>

      <Panel
        title="Farmer directory"
        description="Monitor profiles and verification status"
        action={
          <div className="flex flex-wrap gap-2">
            <input
              className="admin-filter w-56"
              placeholder="Search farmers..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <select
              className="admin-filter"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              aria-label="Filter by status"
            >
              {statuses.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
        }
      >
        <TableShell>
          <thead>
            <tr>
              <Th>Farmer</Th>
              <Th>Location</Th>
              <Th>Crops</Th>
              <Th>Land</Th>
              <Th>Recent activity</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((farmer) => (
              <tr key={farmer.id} className="hover:bg-green-50/40">
                <Td>
                  <span className="font-bold text-slate-900">{farmer.name}</span>
                  <span className="block text-xs text-slate-400">{farmer.phone}</span>
                </Td>
                <Td className="whitespace-nowrap text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={12} /> {farmer.location}
                  </span>
                </Td>
                <Td className="text-slate-600">{farmer.crops}</Td>
                <Td className="whitespace-nowrap text-slate-500">{farmer.land}</Td>
                <Td className="max-w-[220px] text-slate-500">{farmer.activity}</Td>
                <Td>
                  <StatusBadge status={farmer.status} />
                </Td>
                <Td>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setViewFarmer(farmer)}
                      className="admin-action admin-action-slate"
                    >
                      <Eye size={12} /> View
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(farmer)}
                      className="admin-action admin-action-blue"
                    >
                      <Pencil size={12} /> Edit
                    </button>
                    {farmer.status === "Pending" && (
                      <button
                        type="button"
                        onClick={() => setFarmerStatus(farmer.id, "Verified")}
                        className="admin-action admin-action-green"
                      >
                        <BadgeCheck size={12} /> Verify
                      </button>
                    )}
                    {farmer.status === "Verified" && (
                      <button
                        type="button"
                        onClick={() => setFarmerStatus(farmer.id, "Suspended")}
                        className="admin-action admin-action-red"
                      >
                        <ShieldOff size={12} /> Suspend
                      </button>
                    )}
                    {farmer.status === "Suspended" && (
                      <button
                        type="button"
                        onClick={() => setFarmerStatus(farmer.id, "Verified")}
                        className="admin-action admin-action-green"
                      >
                        <BadgeCheck size={12} /> Reinstate
                      </button>
                    )}
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableShell>
        {filtered.length === 0 && (
          <p className="p-10 text-center text-sm text-slate-500">
            No farmers match your filters.
          </p>
        )}
      </Panel>

      <AdminModal
        open={Boolean(viewFarmer)}
        title={viewFarmer?.name ?? "Farmer profile"}
        description="Profile and verification summary"
        onClose={() => setViewFarmer(null)}
        footer={
          <button type="button" className="btn-light" onClick={() => setViewFarmer(null)}>
            Close
          </button>
        }
      >
        {viewFarmer && (
          <dl className="grid gap-3 text-sm">
            {[
              ["Phone", viewFarmer.phone],
              ["Location", viewFarmer.location],
              ["Crops", viewFarmer.crops],
              ["Land", viewFarmer.land],
              ["Joined", viewFarmer.joined],
              ["Recent activity", viewFarmer.activity],
            ].map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="shrink-0 text-slate-500">{label}</dt>
                <dd className="text-right font-semibold text-slate-800">{value}</dd>
              </div>
            ))}
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Status</dt>
              <dd><StatusBadge status={viewFarmer.status} /></dd>
            </div>
          </dl>
        )}
      </AdminModal>

      <AdminModal
        open={Boolean(editFarmer)}
        title="Edit farmer profile"
        description="Update verified profile information"
        onClose={() => setEditFarmer(null)}
        footer={
          <>
            <button type="button" className="btn-light" onClick={() => setEditFarmer(null)}>
              Cancel
            </button>
            <button type="submit" form="farmer-edit-form" className="btn-primary">
              Save changes
            </button>
          </>
        }
      >
        <form id="farmer-edit-form" onSubmit={saveFarmer} className="grid gap-4">
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
            Farmer name
            <input
              className="field"
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              required
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Phone
              <input
                className="field"
                value={draft.phone}
                onChange={(event) => setDraft({ ...draft, phone: event.target.value })}
              />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Location
              <input
                className="field"
                value={draft.location}
                onChange={(event) => setDraft({ ...draft, location: event.target.value })}
              />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Crops
              <input
                className="field"
                value={draft.crops}
                onChange={(event) => setDraft({ ...draft, crops: event.target.value })}
              />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Land
              <input
                className="field"
                value={draft.land}
                onChange={(event) => setDraft({ ...draft, land: event.target.value })}
              />
            </label>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
