"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  Bug,
  CheckCircle2,
  ClipboardCheck,
  Pencil,
  Plus,
  ScanLine,
  Trash2,
} from "lucide-react";
import {
  diseaseLibrary,
  diseaseRecords,
  type DiseaseInfo,
  type DiseaseRecord,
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

export default function AdminDiseasePage() {
  const [records, setRecords] = useState<DiseaseRecord[]>(diseaseRecords);
  const [library, setLibrary] = useState<DiseaseInfo[]>(diseaseLibrary);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState({
    name: "",
    crop: "",
    symptoms: "",
    treatment: "",
  });

  const pending = records.filter((record) => record.status === "Pending review");
  const reviewed = records.filter((record) => record.status === "Reviewed");
  const averageConfidence = useMemo(() => {
    if (records.length === 0) return 0;
    const total = records.reduce((sum, record) => sum + record.confidence, 0);
    return Math.round(total / records.length);
  }, [records]);

  const markReviewed = (id: number) => {
    setRecords((prev) =>
      prev.map((record) =>
        record.id === id ? { ...record, status: "Reviewed" } : record,
      ),
    );
    notify("Detection record reviewed");
  };

  const openNew = () => {
    setEditingId(null);
    setDraft({ name: "", crop: "", symptoms: "", treatment: "" });
    setShowForm(true);
  };

  const openEdit = (info: DiseaseInfo) => {
    setEditingId(info.id);
    setDraft({
      name: info.name,
      crop: info.crop,
      symptoms: info.symptoms,
      treatment: info.treatment,
    });
    setShowForm(true);
  };

  const saveDisease = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft.name.trim() || !draft.crop.trim()) {
      notify("Disease name and crop are required", "warning");
      return;
    }
    if (editingId !== null) {
      setLibrary((prev) =>
        prev.map((item) =>
          item.id === editingId ? { ...item, ...draft } : item,
        ),
      );
      notify("Disease information updated");
    } else {
      setLibrary((prev) => [{ id: Date.now(), ...draft }, ...prev]);
      notify("Disease added to library");
    }
    setShowForm(false);
  };

  const removeDisease = async (info: DiseaseInfo) => {
    const confirmed = await confirmAction(
      "Delete disease information?",
      `${info.name} will be removed from the disease library.`,
      "Delete",
    );
    if (!confirmed) return;
    setLibrary((prev) => prev.filter((item) => item.id !== info.id));
    notify("Disease deleted", "warning");
  };

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="AI crop health"
        title="AI disease management"
        description="Monitor crop disease scans and maintain the disease library with treatment guidance."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={ScanLine} label="Total scans" value={records.length} hint="Recent AI detections" />
        <StatCard icon={Activity} label="Pending review" value={pending.length} hint="Need admin attention" />
        <StatCard icon={CheckCircle2} label="Reviewed" value={reviewed.length} hint="Checked by team" />
        <StatCard icon={Bug} label="Average confidence" value={`${averageConfidence}%`} hint="Across detections" />
      </div>

      <Panel
        title="Detection activity"
        description="Recent crop disease scans submitted by farmers"
      >
        <TableShell>
          <thead>
            <tr>
              <Th>Crop</Th>
              <Th>Farmer</Th>
              <Th>Prediction</Th>
              <Th>Confidence</Th>
              <Th>Date</Th>
              <Th>Status</Th>
              <Th>Action</Th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr key={record.id} className="hover:bg-green-50/40">
                <Td className="font-bold text-slate-900">{record.crop}</Td>
                <Td className="text-slate-600">{record.farmer}</Td>
                <Td className="text-slate-600">{record.prediction}</Td>
                <Td>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-green-600"
                        style={{ width: `${record.confidence}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-600">
                      {record.confidence}%
                    </span>
                  </div>
                </Td>
                <Td className="whitespace-nowrap text-slate-500">{record.date}</Td>
                <Td><StatusBadge status={record.status} /></Td>
                <Td>
                  {record.status === "Pending review" ? (
                    <button
                      type="button"
                      onClick={() => markReviewed(record.id)}
                      className="admin-action admin-action-green"
                    >
                      <ClipboardCheck size={12} /> Review
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">Completed</span>
                  )}
                </Td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      </Panel>

      <Panel
        title="Disease library"
        description="Manage disease information and treatment suggestions"
        action={
          <button type="button" onClick={openNew} className="btn-primary text-sm">
            <Plus size={15} /> Add disease
          </button>
        }
      >
        <div className="grid gap-4 p-5 md:grid-cols-2">
          {library.map((info) => (
            <article
              key={info.id}
              className="rounded-2xl border border-slate-100 bg-slate-50/40 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-extrabold text-slate-900">{info.name}</h3>
                  <span className="mt-1 inline-block rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold text-green-800">
                    {info.crop}
                  </span>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(info)}
                    className="admin-action admin-action-blue"
                  >
                    <Pencil size={12} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => removeDisease(info)}
                    className="admin-action admin-action-red"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Symptoms
                  </dt>
                  <dd className="mt-1 leading-6 text-slate-600">{info.symptoms}</dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Treatment guidance
                  </dt>
                  <dd className="mt-1 leading-6 text-slate-600">{info.treatment}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </Panel>

      <AdminModal
        open={showForm}
        title={editingId === null ? "Add disease information" : "Edit disease information"}
        description="Provide symptoms and safe treatment guidance"
        onClose={() => setShowForm(false)}
        footer={
          <>
            <button type="button" className="btn-light" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button type="submit" form="disease-form" className="btn-primary">
              {editingId === null ? "Add disease" : "Save changes"}
            </button>
          </>
        }
      >
        <form id="disease-form" onSubmit={saveDisease} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Disease name
              <input
                className="field"
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                required
              />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Crop
              <input
                className="field"
                value={draft.crop}
                onChange={(event) => setDraft({ ...draft, crop: event.target.value })}
                required
              />
            </label>
          </div>
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
            Symptoms
            <textarea
              className="field min-h-20 resize-y"
              value={draft.symptoms}
              onChange={(event) => setDraft({ ...draft, symptoms: event.target.value })}
            />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
            Treatment suggestions
            <textarea
              className="field min-h-24 resize-y"
              value={draft.treatment}
              onChange={(event) => setDraft({ ...draft, treatment: event.target.value })}
            />
          </label>
        </form>
      </AdminModal>
    </div>
  );
}
