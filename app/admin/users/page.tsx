"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Eye,
  Lock,
  Trash2,
  UserCheck,
  UserRound,
  Users,
  X,
} from "lucide-react";
import {
  adminUsers,
  type AdminUser,
  type UserStatus,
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
import { confirmAction, notify } from "@/lib/admin-toast";

const roles = ["All", "Farmer", "Buyer", "Expert"];
const statuses = ["All", "Active", "Pending", "Blocked", "Rejected"];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>(adminUsers);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("All");
  const [status, setStatus] = useState("All");
  const [viewUser, setViewUser] = useState<AdminUser | null>(null);

  const filtered = useMemo(
    () =>
      users.filter(
        (user) =>
          (role === "All" || user.role === role) &&
          (status === "All" || user.status === status) &&
          `${user.name} ${user.email} ${user.location}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [users, role, status, search],
  );

  const count = (value: UserStatus) =>
    users.filter((user) => user.status === value).length;

  const updateStatus = (id: number, next: UserStatus) => {
    setUsers((prev) =>
      prev.map((user) => (user.id === id ? { ...user, status: next } : user)),
    );
    const user = users.find((item) => item.id === id);
    notify(`${user?.name ?? "User"} marked ${next}`, next === "Active" ? "success" : "warning");
  };

  const removeUser = async (user: AdminUser) => {
    const confirmed = await confirmAction(
      "Delete this account?",
      `${user.name} will be permanently removed from the platform.`,
      "Delete account",
    );
    if (!confirmed) return;
    setUsers((prev) => prev.filter((item) => item.id !== user.id));
    notify("Account deleted", "warning");
  };

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Access control"
        title="User management"
        description="Review accounts, approve new registrations, block abusive users and keep the community safe."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label="Total users" value={users.length} hint="All registered accounts" />
        <StatCard icon={UserCheck} label="Active" value={count("Active")} hint="Can buy and sell" />
        <StatCard icon={UserRound} label="Pending" value={count("Pending")} hint="Awaiting approval" />
        <StatCard icon={Lock} label="Blocked" value={count("Blocked")} hint="Access restricted" />
      </div>

      <Panel>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <input
            className="field flex-1"
            placeholder="Search by name, email or location..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select
            className="admin-filter"
            value={role}
            onChange={(event) => setRole(event.target.value)}
            aria-label="Filter by role"
          >
            {roles.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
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

        <TableShell>
          <thead>
            <tr>
              <Th>User</Th>
              <Th>Role</Th>
              <Th>Location</Th>
              <Th>Joined</Th>
              <Th>Listings</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((user) => (
              <tr key={user.id} className="hover:bg-green-50/40">
                <Td>
                  <span className="font-bold text-slate-900">{user.name}</span>
                  <span className="block text-xs text-slate-400">{user.email}</span>
                </Td>
                <Td className="text-slate-600">{user.role}</Td>
                <Td className="text-slate-500">{user.location}</Td>
                <Td className="whitespace-nowrap text-slate-500">{user.joined}</Td>
                <Td className="text-slate-500">{user.listings}</Td>
                <Td>
                  <StatusBadge status={user.status} />
                </Td>
                <Td>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setViewUser(user)}
                      className="admin-action admin-action-slate"
                    >
                      <Eye size={12} /> View
                    </button>
                    {user.status === "Pending" && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateStatus(user.id, "Active")}
                          className="admin-action admin-action-green"
                        >
                          <Check size={12} /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => updateStatus(user.id, "Rejected")}
                          className="admin-action admin-action-amber"
                        >
                          <X size={12} /> Reject
                        </button>
                      </>
                    )}
                    {user.status === "Active" && (
                      <button
                        type="button"
                        onClick={() => updateStatus(user.id, "Blocked")}
                        className="admin-action admin-action-amber"
                      >
                        <Lock size={12} /> Block
                      </button>
                    )}
                    {(user.status === "Blocked" || user.status === "Rejected") && (
                      <button
                        type="button"
                        onClick={() => updateStatus(user.id, "Active")}
                        className="admin-action admin-action-green"
                      >
                        <UserCheck size={12} /> Activate
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeUser(user)}
                      className="admin-action admin-action-red"
                    >
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableShell>

        {filtered.length === 0 && (
          <p className="p-10 text-center text-sm text-slate-500">
            No users match your filters.
          </p>
        )}
      </Panel>

      <AdminModal
        open={Boolean(viewUser)}
        title={viewUser?.name ?? "User details"}
        description="Account information and activity"
        onClose={() => setViewUser(null)}
        footer={
          <button
            type="button"
            className="btn-light"
            onClick={() => setViewUser(null)}
          >
            Close
          </button>
        }
      >
        {viewUser && (
          <dl className="grid gap-3 text-sm">
            {[
              ["Role", viewUser.role],
              ["Email", viewUser.email],
              ["Phone", viewUser.phone],
              ["Location", viewUser.location],
              ["Joined", viewUser.joined],
              ["Listings", String(viewUser.listings)],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2"
              >
                <dt className="text-slate-500">{label}</dt>
                <dd className="text-right font-semibold text-slate-800">
                  {value}
                </dd>
              </div>
            ))}
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Status</dt>
              <dd>
                <StatusBadge status={viewUser.status} />
              </dd>
            </div>
          </dl>
        )}
      </AdminModal>
    </div>
  );
}
