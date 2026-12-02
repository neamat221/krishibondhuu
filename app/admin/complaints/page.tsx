"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Eye,
  MessageSquare,
  MessagesSquare,
  Send,
  ShieldAlert,
} from "lucide-react";
import {
  complaints as initialComplaints,
  type Complaint,
  type ComplaintStatus,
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

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>(initialComplaints);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [viewComplaint, setViewComplaint] = useState<Complaint | null>(null);
  const [reply, setReply] = useState("");

  const filtered = useMemo(
    () =>
      complaints.filter(
        (complaint) =>
          (status === "All" || complaint.status === status) &&
          `${complaint.from} ${complaint.subject} ${complaint.message}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [complaints, status, search],
  );

  const count = (value: ComplaintStatus) =>
    complaints.filter((complaint) => complaint.status === value).length;

  const updateStatus = (id: number, next: ComplaintStatus, message: string) => {
    setComplaints((prev) =>
      prev.map((complaint) =>
        complaint.id === id ? { ...complaint, status: next } : complaint,
      ),
    );
    notify(message);
  };

  const openComplaint = (complaint: Complaint) => {
    setViewComplaint(complaint);
    setReply("");
  };

  const sendReply = () => {
    if (!viewComplaint) return;
    if (!reply.trim()) {
      notify("Write a reply before sending", "warning");
      return;
    }
    updateStatus(viewComplaint.id, "Resolved", "Reply sent and complaint resolved");
    setViewComplaint(null);
    setReply("");
  };

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Support centre"
        title="Complaints & support"
        description="Review issues from farmers, buyers and experts, track priorities and resolve complaints quickly."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={MessagesSquare} label="Total complaints" value={complaints.length} hint="All support tickets" />
        <StatCard icon={ShieldAlert} label="Open" value={count("Open")} hint="Awaiting first response" />
        <StatCard icon={Clock3} label="In progress" value={count("In progress")} hint="Being handled" />
        <StatCard icon={CheckCircle2} label="Resolved" value={count("Resolved")} hint="Closed successfully" />
      </div>

      <Panel
        title="Support tickets"
        description="Complaints from across the platform"
        action={
          <div className="flex flex-wrap gap-2">
            <input
              className="admin-filter w-56"
              placeholder="Search complaints..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <select
              className="admin-filter"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              aria-label="Filter complaints by status"
            >
              {["All", "Open", "In progress", "Resolved"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
        }
      >
        <TableShell>
          <thead>
            <tr>
              <Th>From</Th>
              <Th>Subject</Th>
              <Th>Priority</Th>
              <Th>Date</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((complaint) => (
              <tr key={complaint.id} className="hover:bg-green-50/40">
                <Td>
                  <span className="font-bold text-slate-900">{complaint.from}</span>
                  <span className="block text-xs text-slate-400">{complaint.role}</span>
                </Td>
                <Td className="max-w-[260px] font-semibold text-slate-700">
                  {complaint.subject}
                </Td>
                <Td><StatusBadge status={complaint.priority} /></Td>
                <Td className="whitespace-nowrap text-slate-500">{complaint.date}</Td>
                <Td><StatusBadge status={complaint.status} /></Td>
                <Td>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => openComplaint(complaint)}
                      className="admin-action admin-action-slate"
                    >
                      <Eye size={12} /> View
                    </button>
                    {complaint.status === "Open" && (
                      <button
                        type="button"
                        onClick={() =>
                          updateStatus(complaint.id, "In progress", "Complaint taken for review")
                        }
                        className="admin-action admin-action-blue"
                      >
                        <MessageSquare size={12} /> Take
                      </button>
                    )}
                    {complaint.status !== "Resolved" && (
                      <button
                        type="button"
                        onClick={() =>
                          updateStatus(complaint.id, "Resolved", "Complaint resolved")
                        }
                        className="admin-action admin-action-green"
                      >
                        <CheckCircle2 size={12} /> Resolve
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
            No complaints match your filters.
          </p>
        )}
      </Panel>

      <AdminModal
        open={Boolean(viewComplaint)}
        title={viewComplaint?.subject ?? "Complaint"}
        description={
          viewComplaint
            ? `${viewComplaint.from} · ${viewComplaint.role} · ${viewComplaint.date}`
            : undefined
        }
        onClose={() => setViewComplaint(null)}
        footer={
          <>
            <button type="button" className="btn-light" onClick={() => setViewComplaint(null)}>
              Close
            </button>
            <button type="button" className="btn-primary" onClick={sendReply}>
              <Send size={15} /> Send reply & resolve
            </button>
          </>
        }
      >
        {viewComplaint && (
          <div className="grid gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={viewComplaint.priority} />
              <StatusBadge status={viewComplaint.status} />
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
              {viewComplaint.message}
            </div>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Reply to {viewComplaint.from}
              <textarea
                className="field min-h-24 resize-y"
                placeholder="Write a helpful response..."
                value={reply}
                onChange={(event) => setReply(event.target.value)}
              />
            </label>
          </div>
        )}
      </AdminModal>
    </div>
  );
}
