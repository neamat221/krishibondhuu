import { NextResponse } from "next/server";
import { normalizeCropAnalysis } from "@/lib/disease-analysis";

export const runtime = "nodejs";
export const maxDuration = 60;

const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";
const API_KEY =
  process.env.GEMINI_API_KEY ||
  process.env.GOOGLE_AI_API_KEY ||
  process.env.GOOGLE_API_KEY;

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const prompt = `You are an experienced agricultural plant pathologist helping smallholder farmers in Bangladesh.
Analyse the attached crop or leaf photo and respond with a JSON object that follows the required schema.

Rules:
- Identify the crop if possible.
- Describe exactly what you see in the photo: leaf colour, spots, lesions, pests, holes, wilting or healthy growth. Put this in "description".
- If the image is not a plant, crop or leaf, set "isPlant" to false and explain briefly in "description". Do not guess a disease.
- If the plant looks healthy, set "disease" to "No visible disease" and explain.
- "confidence" must be a number from 0 to 100. Be honest and lower it when the photo is blurry or unclear.
- "severity" must be Low, Medium, High or Unknown.
- "symptoms", "causes", "treatment" and "prevention" must contain short, practical points (maximum 6 each).
- Keep the language simple enough for a farmer to understand.
- Never recommend banned or highly hazardous pesticides. Always advise confirming with a local agriculture officer before spraying.
- Always include a disclaimer that this is an AI guide, not a confirmed diagnosis.`;

const responseSchema = {
  type: "OBJECT",
  properties: {
    isPlant: { type: "BOOLEAN" },
    crop: { type: "STRING" },
    disease: { type: "STRING" },
    confidence: { type: "NUMBER" },
    severity: {
      type: "STRING",
      enum: ["Low", "Medium", "High", "Unknown"],
    },
    description: { type: "STRING" },
    symptoms: { type: "ARRAY", items: { type: "STRING" } },
    causes: { type: "ARRAY", items: { type: "STRING" } },
    treatment: { type: "ARRAY", items: { type: "STRING" } },
    prevention: { type: "ARRAY", items: { type: "STRING" } },
    disclaimer: { type: "STRING" },
  },
  required: [
    "isPlant",
    "crop",
    "disease",
    "confidence",
    "severity",
    "description",
    "symptoms",
    "treatment",
    "prevention",
    "disclaimer",
  ],
};

type GeminiPart = { text?: string };
type GeminiCandidate = { content?: { parts?: GeminiPart[] } };
type GeminiResponse = { candidates?: GeminiCandidate[] };

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.includes("multipart/form-data")) {
      return NextResponse.json(
        { error: "Send the crop photo as multipart form data." },
        { status: 400 },
      );
    }

    const formData = await request.formData();
    const image = formData.get("image");

    if (!(image instanceof File)) {
      return NextResponse.json(
        {
          error:
            "No image was found in the request. Please choose a crop photo.",
        },
        { status: 400 },
      );
    }

    if (!image.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "The uploaded file must be an image (JPG, PNG or WEBP)." },
        { status: 400 },
      );
    }

    if (image.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          error:
            "The image is too large. Please upload a photo smaller than 10 MB.",
        },
        { status: 413 },
      );
    }

    if (!API_KEY) {
      return NextResponse.json(
        {
          error:
            "AI analysis is not configured yet. Add GEMINI_API_KEY to .env and restart the server. Get a free key from Google AI Studio.",
          code: "NO_API_KEY",
        },
        { status: 503 },
      );
    }

    const base64 = Buffer.from(await image.arrayBuffer()).toString("base64");

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                { text: prompt },
                {
                  inline_data: {
                    mime_type: image.type || "image/jpeg",
                    data: base64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            topP: 0.9,
            maxOutputTokens: 1600,
            responseMimeType: "application/json",
            responseSchema,
          },
        }),
      },
    );

    if (!geminiResponse.ok) {
      const details = await geminiResponse.text();
      console.error(
        "Gemini crop analysis failed:",
        geminiResponse.status,
        details,
      );

      if (geminiResponse.status === 429) {
        return NextResponse.json(
          {
            error:
              "The AI service is busy right now. Please wait a moment and try again.",
          },
          { status: 429 },
        );
      }

      return NextResponse.json(
        {
          error:
            "The AI service could not analyse this photo. Check the server configuration and try again.",
        },
        { status: 502 },
      );
    }

    const data = (await geminiResponse.json()) as GeminiResponse;
    const text = data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text)
      .filter(Boolean)
      .join("\n");

    if (!text) {
      return NextResponse.json(
        {
          error:
            "The AI did not return a result. Try a clearer photo of the affected leaf.",
        },
        { status: 502 },
      );
    }

    const cleaned = text
      .replace(/^```json\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();

    let parsed: unknown;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      console.error("Gemini returned invalid JSON:", cleaned.slice(0, 500));
      return NextResponse.json(
        {
          error:
            "The AI returned an unreadable result. Please try analysing the photo again.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      analysis: normalizeCropAnalysis(parsed),
      provider: "google-gemini",
      model: MODEL,
    });
  } catch (error) {
    console.error("Crop analysis route error:", error);
    return NextResponse.json(
      {
        error:
          "Something went wrong while analysing the photo. Please try again.",
      },
      { status: 500 },
    );
  }
}
