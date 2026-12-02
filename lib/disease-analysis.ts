export type CropSeverity = "Low" | "Medium" | "High" | "Unknown";

export type CropAnalysis = {
  isPlant: boolean;
  crop: string;
  disease: string;
  confidence: number;
  severity: CropSeverity;
  description: string;
  symptoms: string[];
  causes: string[];
  treatment: string[];
  prevention: string[];
  disclaimer: string;
};

const severities: CropSeverity[] = ["Low", "Medium", "High", "Unknown"];

function toTextArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean)
      .slice(0, 8);
  }
  if (typeof value === "string" && value.trim()) {
    return value
      .split(/\n|;/)
      .map((item) => item.replace(/^[-•*\d.)\s]+/, "").trim())
      .filter(Boolean)
      .slice(0, 8);
  }
  return [];
}

function toText(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

export function normalizeCropAnalysis(raw: unknown): CropAnalysis {
  const data =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const confidenceRaw =
    typeof data.confidence === "number"
      ? data.confidence
      : parseFloat(String(data.confidence ?? "").replace(/[^\d.]/g, ""));
  const confidence = Number.isFinite(confidenceRaw)
    ? Math.max(0, Math.min(100, Math.round(confidenceRaw)))
    : 0;
  const severity = severities.includes(data.severity as CropSeverity)
    ? (data.severity as CropSeverity)
    : "Unknown";

  return {
    isPlant:
      data.isPlant === false || String(data.isPlant).toLowerCase() === "false"
        ? false
        : true,
    crop: toText(data.crop, "Unknown crop"),
    disease: toText(data.disease, "Unable to identify"),
    confidence,
    severity,
    description: toText(
      data.description,
      "The AI could not produce a reliable description for this photo.",
    ),
    symptoms: toTextArray(data.symptoms),
    causes: toTextArray(data.causes),
    treatment: toTextArray(data.treatment),
    prevention: toTextArray(data.prevention),
    disclaimer: toText(
      data.disclaimer,
      "This AI assessment is a guide only and is not a confirmed diagnosis. Consult a local agriculture officer before applying any treatment.",
    ),
  };
}
