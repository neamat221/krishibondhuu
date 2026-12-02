"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Image as ImageIcon,
  Leaf,
  ListChecks,
  Loader2,
  Pill,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { CropAnalysis, CropSeverity } from "@/lib/disease-analysis";

const severityStyles: Record<CropSeverity, string> = {
  Low: "bg-green-50 text-green-800 ring-green-200",
  Medium: "bg-amber-50 text-amber-800 ring-amber-200",
  High: "bg-red-50 text-red-700 ring-red-200",
  Unknown: "bg-slate-100 text-slate-600 ring-slate-200",
};

function ResultList({
  title,
  icon: Icon,
  items,
}: {
  title: string;
  icon: LucideIcon;
  items: string[];
}) {
  if (items.length === 0) return null;
  return (
    <div>
      <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-800">
        <Icon size={16} className="text-green-700" />
        {title}
      </h3>
      <ul className="mt-2 space-y-1.5">
        {items.map((item, index) => (
          <li
            key={`${title}-${index}`}
            className="flex gap-2 text-sm leading-6 text-slate-600"
          >
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-green-600" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function DiseasePage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CropAnalysis | null>(null);
  const [error, setError] = useState("");
  const [setupNeeded, setSetupNeeded] = useState(false);
  const [meta, setMeta] = useState<{ provider: string; model: string } | null>(
    null,
  );
  const previewUrl = useRef("");
  const requestId = useRef(0);

  useEffect(() => {
    return () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    };
  }, []);

  const analyze = async (target?: File) => {
    const selected = target ?? file;
    if (!selected) return;
    const id = ++requestId.current;
    setLoading(true);
    setResult(null);
    setError("");
    setSetupNeeded(false);
    setMeta(null);

    try {
      const formData = new FormData();
      formData.append("image", selected);

      const response = await fetch("/api/disease-analysis/gemini", {
        method: "POST",
        body: formData,
      });
      const data = await response.json().catch(() => ({}));
      if (id !== requestId.current) return;

      if (!response.ok) {
        setError(
          data.error ||
            "The AI could not analyse this photo. Please try again with a clearer image.",
        );
        setSetupNeeded(data.code === "NO_API_KEY");
        return;
      }

      setResult(data.analysis as CropAnalysis);
      setMeta({
        provider: String(data.provider ?? "google-gemini"),
        model: String(data.model ?? ""),
      });
    } catch {
      if (id !== requestId.current) return;
      setError(
        "Could not reach the AI service. Check your internet connection and try again.",
      );
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  };

  const handleFile = (nextFile?: File) => {
    if (!nextFile) return;
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    const url = URL.createObjectURL(nextFile);
    previewUrl.current = url;
    setFile(nextFile);
    setPreview(url);
    void analyze(nextFile);
  };

  const reset = () => {
    requestId.current += 1;
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    previewUrl.current = "";
    setFile(null);
    setPreview("");
    setLoading(false);
    setResult(null);
    setError("");
    setSetupNeeded(false);
    setMeta(null);
  };

  return (
    <div className="container-width py-10">
      <div className="max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-widest text-green-700">
          Plant health assistant
        </p>
        <h1 className="mt-2 text-4xl font-black tracking-tight">
          AI crop disease detection
        </h1>
        <p className="mt-3 leading-7 text-slate-600">
          Upload a clear photo of a crop leaf. Google Gemini AI will describe
          what it sees, suggest a possible disease and give safe next steps.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_.95fr]">
        <div className="card p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold">Upload crop image</h2>
              <p className="mt-1 text-sm text-slate-500">
                Use a well-lit, close-up photo of the affected leaf. Analysis
                starts automatically after you choose a photo.
              </p>
            </div>
            {preview && (
              <button
                type="button"
                onClick={reset}
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-200"
              >
                <RefreshCw size={13} /> Change
              </button>
            )}
          </div>
          <label className="mt-5 flex min-h-[280px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-green-200 bg-green-50/60 p-6 text-center hover:bg-green-50">
            {preview ? (
              <img
                src={preview}
                alt="Selected crop"
                className="max-h-64 rounded-xl object-contain"
              />
            ) : (
              <>
                <span className="grid h-16 w-16 place-items-center rounded-2xl bg-white text-green-700 shadow-sm">
                  <UploadCloud size={28} />
                </span>
                <b className="mt-4">Choose a leaf photo</b>
                <span className="mt-1 text-sm text-slate-500">
                  PNG, JPG or WEBP · up to 10 MB
                </span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => handleFile(event.target.files?.[0])}
            />
          </label>
          {file && (
            <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
              <ImageIcon size={15} />
              <span className="truncate">{file.name}</span>
              <span className="shrink-0 text-xs text-slate-400">
                {(file.size / (1024 * 1024)).toFixed(1)} MB
              </span>
            </p>
          )}
          <button
            disabled={!file || loading}
            onClick={() => analyze()}
            className="btn-primary mt-5 w-full disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={17} /> Analysing
                photo...
              </>
            ) : (
              <>
                <Sparkles size={17} /> Analyse with AI
              </>
            )}
          </button>
          <p className="mt-3 text-center text-xs leading-5 text-slate-400">
            Powered by Google Gemini. Your photo is sent securely to the AI
            service for analysis.
          </p>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold">AI analysis result</h2>
            {meta && (
              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-800">
                Google Gemini
              </span>
            )}
          </div>

          {loading ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center text-center">
              <span className="grid h-16 w-16 place-items-center rounded-2xl bg-green-50 text-green-700">
                <Loader2 className="animate-spin" size={26} />
              </span>
              <p className="mt-4 font-bold">Reading your photo</p>
              <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
                The AI is checking leaf colour, spots, pests and other visible
                signs.
              </p>
            </div>
          ) : error ? (
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
              <div className="flex items-center gap-2 font-bold">
                <AlertTriangle size={18} /> Analysis failed
              </div>
              <p className="mt-2">{error}</p>
              {setupNeeded && (
                <div className="mt-3 rounded-lg bg-white/80 p-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                    Setup required
                  </p>
                  <p className="mt-2 text-xs text-slate-600">
                    Create a free key at{" "}
                    <span className="font-semibold">
                      aistudio.google.com/apikey
                    </span>{" "}
                    and add it to <code>.env</code>:
                  </p>
                  <pre className="mt-2 overflow-x-auto rounded-md bg-slate-900 p-2 text-[11px] text-green-200">
                    GEMINI_API_KEY=your_key_here
                  </pre>
                </div>
              )}
            </div>
          ) : result ? (
            <div className="mt-6 grid gap-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-green-700">
                    {result.crop}
                  </p>
                  <h3 className="mt-1 text-2xl font-black tracking-tight text-slate-950">
                    {result.disease}
                  </h3>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ${severityStyles[result.severity]}`}
                >
                  {result.severity} severity
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>AI confidence</span>
                  <span>{result.confidence}%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-green-600"
                    style={{ width: `${result.confidence}%` }}
                  />
                </div>
              </div>

              {!result.isPlant && (
                <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm leading-6 text-amber-900">
                  <AlertTriangle className="mt-0.5 shrink-0" size={17} />
                  <span>
                    This photo may not show a crop or leaf clearly. The AI
                    description below is limited to what is visible.
                  </span>
                </div>
              )}

              <p className="text-sm leading-7 text-slate-600">
                {result.description}
              </p>

              <div className="grid gap-5 border-t border-slate-100 pt-5">
                <ResultList
                  title="Visible symptoms"
                  icon={ListChecks}
                  items={result.symptoms}
                />
                <ResultList
                  title="Possible causes"
                  icon={Search}
                  items={result.causes}
                />
                <ResultList
                  title="Treatment & next steps"
                  icon={Pill}
                  items={result.treatment}
                />
                <ResultList
                  title="Prevention"
                  icon={ShieldCheck}
                  items={result.prevention}
                />
              </div>

              <div className="rounded-xl bg-green-50 p-3 text-xs leading-5 text-green-900">
                <b>Important:</b> {result.disclaimer}
              </div>

              {meta && (
                <p className="text-[11px] text-slate-400">
                  Analysed by Google Gemini
                  {meta.model ? ` · ${meta.model}` : ""}
                </p>
              )}
            </div>
          ) : (
            <div className="flex min-h-[280px] flex-col items-center justify-center text-center">
              <span className="grid h-16 w-16 place-items-center rounded-2xl bg-amber-50 text-amber-600">
                <Leaf size={28} />
              </span>
              <p className="mt-4 font-bold">Your result will appear here</p>
              <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
                Upload a crop photo and select analyse to see the disease
                description, symptoms and treatment guidance.
              </p>
            </div>
          )}
        </div>
      </div>

      <p className="mt-4 flex items-center gap-2 text-xs text-slate-400">
        <CheckCircle2 size={14} /> Photos are used only for this analysis and
        are not stored by this demo.
      </p>
    </div>
  );
}
