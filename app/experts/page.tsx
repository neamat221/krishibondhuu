"use client";
import { useEffect, useRef, useState } from "react";
import { adminExperts, type AdminExpert } from "@/data/admin";
import { addConsultRequest, approvedExperts } from "@/lib/expert-store";
import { MessageCircle, Send, UserRound } from "lucide-react";

const avatarColors = [
  "bg-rose-100 text-rose-700",
  "bg-blue-100 text-blue-700",
  "bg-amber-100 text-amber-700",
  "bg-emerald-100 text-emerald-700",
  "bg-violet-100 text-violet-700",
];

type ExpertCard = {
  name: string;
  role: string;
  area: string;
  initials: string;
  color: string;
};

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter((part) => part && !part.endsWith("."))
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const toCards = (list: AdminExpert[]): ExpertCard[] =>
  list.map((expert, index) => ({
    name: expert.name,
    role: expert.role,
    area: expert.area,
    initials: initialsOf(expert.name),
    color: avatarColors[index % avatarColors.length],
  }));

const initialApproved = toCards(
  adminExperts.filter((expert) => expert.status === "Verified"),
);

export default function ExpertsPage() {
  const [experts, setExperts] = useState<ExpertCard[]>(initialApproved);
  const [selected, setSelected] = useState(initialApproved[0]?.name ?? "");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const messageBoxRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const approved = toCards(approvedExperts());
    setExperts(approved);
    setSelected((current) =>
      approved.some((expert) => expert.name === current)
        ? current
        : (approved[0]?.name ?? ""),
    );
  }, []);

  const focusMessageBox = () => {
    const box = messageBoxRef.current;
    if (!box) return;
    box.focus({ preventScroll: true });
    box.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  return (
    <div className="container-width py-10">
      <p className="text-sm font-bold uppercase tracking-widest text-green-700">
        Knowledge from people who know
      </p>
      <h1 className="mt-2 text-4xl font-black tracking-tight">
        Talk to an agriculture expert
      </h1>
      <p className="mt-3 max-w-2xl leading-7 text-slate-600">
        Find a specialist and prepare a question about crop health, soil,
        fertilizer or cultivation.
      </p>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
        <div className="grid gap-4">
          {experts.length === 0 ? (
            <div className="card p-8 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-green-50 text-green-700">
                <UserRound size={24} />
              </span>
              <b className="mt-4 block text-lg">No approved experts yet</b>
              <p className="mt-1 text-sm text-slate-500">
                Experts appear here only after an administrator verifies them.
              </p>
            </div>
          ) : (
            experts.map((e) => (
              <div
                onClick={() => {
                  setSelected(e.name);
                  setSent(false);
                }}
                onKeyDown={(ev) => {
                  if (ev.key === "Enter" || ev.key === " ") {
                    ev.preventDefault();
                    setSelected(e.name);
                    setSent(false);
                  }
                }}
                role="button"
                tabIndex={0}
                key={e.name}
                className={`card flex cursor-pointer items-center gap-4 p-5 text-left transition ${selected === e.name ? "card-selected" : ""}`}
              >
                <span
                  className={`grid h-14 w-14 place-items-center rounded-2xl text-lg font-black ${e.color}`}
                >
                  {e.initials}
                </span>
                <span className="min-w-0 flex-1">
                  <b className="block text-lg">{e.name}</b>
                  <span className="mt-1 block text-sm font-semibold text-green-800">
                    {e.role}
                  </span>
                  <span className="mt-1 block text-sm text-slate-500">
                    {e.area}
                  </span>
                </span>
                <button
                  type="button"
                  title={`Chat with ${e.name}`}
                  aria-label={`Chat with ${e.name}`}
                  onClick={(ev) => {
                    ev.stopPropagation();
                    setSelected(e.name);
                    setSent(false);
                    focusMessageBox();
                  }}
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-green-50 text-green-700 transition hover:bg-green-100 hover:text-green-900"
                >
                  <MessageCircle size={20} />
                </button>
              </div>
            ))
          )}
        </div>
        <div className="card h-fit p-6">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-green-50 text-green-800">
            <UserRound />
          </span>
          <h2 className="mt-4 text-xl font-extrabold">Send a question</h2>
          <p className="mt-1 text-sm text-slate-500">
            Selected expert:{" "}
            <b className="text-slate-800">{selected || "None"}</b>
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!selected || !message.trim()) return;
              const request = {
                id: Date.now(),
                farmer: localStorage.getItem("kb-name") || "Farmer",
                expert: selected,
                topic: message.trim(),
                date: new Date().toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                }),
                status: "Open" as const,
              };
              addConsultRequest(request);
              setSent(true);
              setMessage("");
            }}
          >
            <label className="mt-5 block text-sm font-bold">
              Your farming question
            </label>
            <textarea
              ref={messageBoxRef}
              className="field mt-2 min-h-36 resize-y"
              placeholder="Describe your crop, symptoms, location and when the problem started..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={!selected}
              required
            />
            <button
              className="btn-primary mt-4 w-full disabled:opacity-60"
              disabled={!selected}
            >
              <Send size={16} /> Submit demo request
            </button>
          </form>
          {sent && (
            <p className="mt-4 rounded-xl bg-green-50 p-3 text-sm font-semibold text-green-800">
              Demo request prepared. Connect a backend to deliver this question
              to the expert.
            </p>
          )}
          <p className="mt-4 text-xs leading-5 text-slate-400">
            Only experts approved by an administrator are shown here. Verify
            expert identity and qualifications before enabling real
            consultations.
          </p>
        </div>
      </div>
    </div>
  );
}
