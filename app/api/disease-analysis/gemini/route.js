import { GoogleGenAI, Type } from "@google/genai";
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
  type: Type.OBJECT,
  properties: {
    isPlant: { type: Type.BOOLEAN },
    crop: { type: Type.STRING },
    disease: { type: Type.STRING },
    confidence: { type: Type.NUMBER },
    severity: {
      type: Type.STRING,
      enum: ["Low", "Medium", "High", "Unknown"],
    },
    description: { type: Type.STRING },
    symptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
    causes: { type: Type.ARRAY, items: { type: Type.STRING } },
    treatment: { type: Type.ARRAY, items: { type: Type.STRING } },
    prevention: { type: Type.ARRAY, items: { type: Type.STRING } },
    disclaimer: { type: Type.STRING },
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

export async function POST(request) {
  try {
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

    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      return await analyseImage(request, ai);
    }

    if (contentType.includes("application/json")) {
      const { question } = await request.json();
      if (!question || typeof question !== "string") {
        return NextResponse.json(
          { error: "Please send a question to ask the AI." },
          { status: 400 },
        );
      }

      const response = await ai.models.generateContent({
        model: MODEL,
        contents: question,
      });

      return NextResponse.json({ answer: response.text });
    }

    return NextResponse.json(
      { error: "Send the crop photo as multipart form data." },
      { status: 400 },
    );
  } catch (error) {
    console.error("Gemini route error:", error);
    return NextResponse.json(
      {
        error:
          "Something went wrong while analysing the photo. Please try again.",
      },
      { status: 500 },
    );
  }
}

async function analyseImage(request, ai) {
  const formData = await request.formData();
  const image = formData.get("image");

  if (!(image instanceof File)) {
    return NextResponse.json(
      {
        error: "No image was found in the request. Please choose a crop photo.",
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

  const base64 = Buffer.from(await image.arrayBuffer()).toString("base64");

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: [
      {
        role: "user",
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: image.type || "image/jpeg",
              data: base64,
            },
          },
        ],
      },
    ],
    config: {
      temperature: 0.2,
      topP: 0.9,
      maxOutputTokens: 1600,
      responseMimeType: "application/json",
      responseSchema,
    },
  });

  const text = response.text;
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

  let parsed;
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
}
