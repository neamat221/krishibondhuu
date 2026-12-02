"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  MessageSquare,
  Plus,
  UserCheck,
  UserRound,
  X,
} from "lucide-react";
import {
  adminExperts,
  consultRequests,
  consultationStatuses,
  type AdminExpert,
  type ConsultRequest,
  type ConsultationStatus,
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
import {
  readConsultRequests,
  readExperts,
  saveConsultRequests,
  saveExperts,
} from "@/lib/expert-store";

export default function AdminExpertsPage() {
  const [experts, setExperts] = useState<AdminExpert[]>(adminExperts);
  const [requests, setRequests] = useState<ConsultRequest[]>(consultRequests);
  const [status, setStatus] = useState("All");
  const [adding, setAdding] = useState(false);
  const [questionPage, setQuestionPage] = useState(1);
  const [draft, setDraft] = useState({
    name: "",
    role: "",
    area: "",
    phone: "",
    status: "Pending" as AdminExpert["status"],
    consultations: "0",
  });

  useEffect(() => {
    setExperts(readExperts());
    const loadRequests = () => setRequests(readConsultRequests());
    loadRequests();
    window.addEventListener("storage", loadRequests);
    window.addEventListener("focus", loadRequests);
    return () => {
      window.removeEventListener("storage", loadRequests);
      window.removeEventListener("focus", loadRequests);
    };
  }, []);

  const filteredExperts = useMemo(
    () =>
      experts.filter((expert) => status === "All" || expert.status === status),
    [experts, status],
  );

  const setExpertStatus = (id: number, next: AdminExpert["status"]) => {
    setExperts((prev) => {
      const updated = prev.map((expert) =>
        expert.id === id ? { ...expert, status: next } : expert,
      );
      saveExperts(updated);
      return updated;
    });
    notify(`Expert ${next.toLowerCase()}`, next === "Verified" ? "success" : "warning");
  };

  const setRequestStatus = (id: number, next: ConsultationStatus) => {
    setRequests((prev) => {
      const updated = prev.map((request) =>
        request.id === id ? { ...request, status: next } : request,
      );
      saveConsultRequests(updated);
      return updated;
    });
    notify(`Consultation marked ${next}`);
  };

  const openAdd = () => {
    setDraft({
      name: "",
      role: "",
      area: "",
      phone: "",
      status: "Pending",
      consultations: "0",
    });
    setAdding(true);
  };

  const addExpert = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft.name.trim() || !draft.role.trim() || !draft.phone.trim()) {
      notify("Enter the expert name, speciality and phone number", "warning");
      return;
    }
    const nextId = experts.reduce((max, expert) => Math.max(max, expert.id), 0) + 1;
    const next: AdminExpert = {
      id: nextId,
      name: draft.name.trim(),
      role: draft.role.trim(),
      area: draft.area.trim(),
      phone: draft.phone.trim(),
      status: draft.status,
      consultations: Number(draft.consultations) || 0,
    };
    setExperts((prev) => {
      const updated = [next, ...prev];
      saveExperts(updated);
      return updated;
    });
    notify(`${next.name} added to expert registrations`, "success");
    setAdding(false);
  };

  const openRequests = requests.filter((request) => request.status === "Open");

  const QUESTIONS_PER_PAGE = 5;

  const sortedQuestions = useMemo(
    () => [...requests].sort((a, b) => b.id - a.id),
    [requests],
  );

  const totalQuestionPages = Math.max(
    1,
    Math.ceil(sortedQuestions.length / QUESTIONS_PER_PAGE),
  );
  const currentQuestionPage = Math.min(questionPage, totalQuestionPages);
  const pageQuestions = sortedQuestions.slice(
    (currentQuestionPage - 1) * QUESTIONS_PER_PAGE,
    currentQuestionPage * QUESTIONS_PER_PAGE,
  );

  const firstQuestionId = sortedQuestions[0]?.id;

  useEffect(() => {
    setQuestionPage(1);
  }, [firstQuestionId]);

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Knowledge network"
        title="Expert management"
        description="Verify agricultural specialists, approve registrations and manage farmer consultation requests."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={UserRound} label="Total experts" value={experts.length} hint="Registered specialists" />
        <StatCard icon={BadgeCheck} label="Verified" value={experts.filter((expert) => expert.status === "Verified").length} hint="Approved experts" />
        <StatCard icon={UserCheck} label="Pending" value={experts.filter((expert) => expert.status === "Pending").length} hint="Awaiting approval" />
        <StatCard icon={MessageSquare} label="Open requests" value={openRequests.length} hint="Need expert response" />
      </div>

      <Panel
        title="Your farming question"
        description="Questions submitted by farmers, 5 per page, newest first"
        action={
          <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-800">
            <MessageSquare size={13} /> {requests.length} total
          </span>
        }
      >
        {sortedQuestions.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            No questions submitted yet.
          </p>
        ) : (
          <>
            <div className="divide-y divide-slate-100">
              {pageQuestions.map((request) => (
                <div key={request.id} className="flex items-start gap-3 px-5 py-4">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-green-50 text-green-700">
                    <MessageSquare size={15} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold leading-5 text-slate-800">
                      {request.topic}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {request.farmer} → {request.expert} · {request.date}
                    </p>
                  </div>
                  <StatusBadge status={request.status} />
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3">
              <span className="text-xs text-slate-500">
                {`Showing ${(currentQuestionPage - 1) * QUESTIONS_PER_PAGE + 1}–${Math.min(
                  currentQuestionPage * QUESTIONS_PER_PAGE,
                  sortedQuestions.length,
                )} of ${sortedQuestions.length}`}
              </span>
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setQuestionPage((page) => Math.max(1, page - 1))
                  }
                  disabled={currentQuestionPage === 1}
                  className="admin-action admin-action-slate disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={12} /> Prev
                </button>
                {Array.from({ length: totalQuestionPages }, (_, index) => index + 1).map(
                  (page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setQuestionPage(page)}
                      className={`grid h-7 w-7 place-items-center rounded-lg text-xs font-bold transition ${
                        page === currentQuestionPage
                          ? "bg-green-700 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-green-50 hover:text-green-800"
                      }`}
                    >
                      {page}
                    </button>
                  ),
                )}
                <button
                  type="button"
                  onClick={() =>
                    setQuestionPage((page) =>
                      Math.min(totalQuestionPages, page + 1),
                    )
                  }
                  disabled={currentQuestionPage === totalQuestionPages}
                  className="admin-action admin-action-slate disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next <ChevronRight size={12} />
                </button>
              </div>
            </div>
          </>
        )}
      </Panel>

      <Panel
        title="Expert registrations"
        description="Review qualifications before approving experts"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <select
              className="admin-filter"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              aria-label="Filter experts by status"
            >
              {["All", "Verified", "Pending", "Rejected"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <button type="button" onClick={openAdd} className="btn-primary text-sm">
              <Plus size={14} /> Add expert
            </button>
          </div>
        }
      >
        <TableShell>
          <thead>
            <tr>
              <Th>Expert</Th>
              <Th>Speciality</Th>
              <Th>Focus area</Th>
              <Th>Consultations</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filteredExperts.map((expert) => (
              <tr key={expert.id} className="hover:bg-green-50/40">
                <Td>
                  <span className="font-bold text-slate-900">{expert.name}</span>
                  <span className="block text-xs text-slate-400">{expert.phone}</span>
                </Td>
                <Td className="text-slate-600">{expert.role}</Td>
                <Td className="max-w-[230px] text-slate-500">{expert.area}</Td>
                <Td className="text-slate-500">{expert.consultations}</Td>
                <Td><StatusBadge status={expert.status} /></Td>
                <Td>
                  <div className="flex flex-wrap gap-1.5">
                    {expert.status === "Pending" && (
                      <>
                        <button
                          type="button"
                          onClick={() => setExpertStatus(expert.id, "Verified")}
                          className="admin-action admin-action-green"
                        >
                          <BadgeCheck size={12} /> Verify
                        </button>
                        <button
                          type="button"
                          onClick={() => setExpertStatus(expert.id, "Rejected")}
                          className="admin-action admin-action-amber"
                        >
                          <X size={12} /> Reject
                        </button>
                      </>
                    )}
                    {expert.status === "Verified" && (
                      <button
                        type="button"
                        onClick={() => setExpertStatus(expert.id, "Rejected")}
                        className="admin-action admin-action-red"
                      >
                        <X size={12} /> Revoke
                      </button>
                    )}
                    {expert.status === "Rejected" && (
                      <button
                        type="button"
                        onClick={() => setExpertStatus(expert.id, "Verified")}
                        className="admin-action admin-action-green"
                      >
                        <BadgeCheck size={12} /> Approve
                      </button>
                    )}
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableShell>
        {filteredExperts.length === 0 && (
          <p className="p-10 text-center text-sm text-slate-500">
            No experts match this filter.
          </p>
        )}
      </Panel>

      <Panel
        title="Consultation requests"
        description="Manage questions sent from farmers to experts"
        action={
          <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-800">
            <ClipboardList size={13} /> {requests.length} total
          </span>
        }
      >
        <TableShell>
          <thead>
            <tr>
              <Th>Farmer</Th>
              <Th>Expert</Th>
              <Th>Your farming question</Th>
              <Th>Date</Th>
              <Th>Status</Th>
              <Th>Update</Th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request.id} className="hover:bg-green-50/40">
                <Td className="font-semibold text-slate-800">{request.farmer}</Td>
                <Td className="text-slate-600">{request.expert}</Td>
                <Td className="max-w-[240px] text-slate-500">{request.topic}</Td>
                <Td className="whitespace-nowrap text-slate-500">{request.date}</Td>
                <Td><StatusBadge status={request.status} /></Td>
                <Td>
                  <select
                    className="admin-filter !py-1.5 !text-xs"
                    value={request.status}
                    onChange={(event) =>
                      setRequestStatus(
                        request.id,
                        event.target.value as ConsultationStatus,
                      )
                    }
                    aria-label={`Update request for ${request.farmer}`}
                  >
                    {consultationStatuses.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      </Panel>

      <AdminModal
        open={adding}
        title="Add expert"
        description="Insert a new specialist into expert registrations"
        onClose={() => setAdding(false)}
        footer={
          <>
            <button type="button" className="btn-light" onClick={() => setAdding(false)}>
              Cancel
            </button>
            <button type="submit" form="expert-add-form" className="btn-primary">
              Add expert
            </button>
          </>
        }
      >
        <form id="expert-add-form" onSubmit={addExpert} className="grid gap-4">
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
            Expert name
            <input
              className="field"
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              placeholder="e.g. Dr. Kamal Uddin"
              required
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Speciality
              <input
                className="field"
                value={draft.role}
                onChange={(event) => setDraft({ ...draft, role: event.target.value })}
                placeholder="e.g. Plant Pathologist"
                required
              />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Status
              <select
                className="field"
                value={draft.status}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    status: event.target.value as AdminExpert["status"],
                  })
                }
              >
                {(["Verified", "Pending", "Rejected"] as AdminExpert["status"][]).map(
                  (item) => (
                    <option key={item}>{item}</option>
                  ),
                )}
              </select>
            </label>
          </div>
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
            Focus area
            <input
              className="field"
              value={draft.area}
              onChange={(event) => setDraft({ ...draft, area: event.target.value })}
              placeholder="e.g. Rice and vegetable diseases"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Phone number
              <input
                className="field"
                type="tel"
                value={draft.phone}
                onChange={(event) => setDraft({ ...draft, phone: event.target.value })}
                placeholder="+880 1XXX-XXXXXX"
                required
              />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Consultations
              <input
                className="field"
                type="number"
                min="0"
                value={draft.consultations}
                onChange={(event) =>
                  setDraft({ ...draft, consultations: event.target.value })
                }
              />
            </label>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
