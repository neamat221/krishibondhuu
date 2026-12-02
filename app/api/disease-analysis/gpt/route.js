import OpenAI from "openai";
import { NextResponse } from "next/server";
import { normalizeCropAnalysis } from "@/lib/disease-analysis";

export const runtime = "nodejs";
export const maxDuration = 60;

const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";
const API_KEY = process.env.OPENAI_API_KEY;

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
  name: "crop_analysis",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      isPlant: { type: "boolean" },
      crop: { type: "string" },
      disease: { type: "string" },
      confidence: { type: "number" },
      severity: {
        type: "string",
        enum: ["Low", "Medium", "High", "Unknown"],
      },
      description: { type: "string" },
      symptoms: { type: "array", items: { type: "string" } },
      causes: { type: "array", items: { type: "string" } },
      treatment: { type: "array", items: { type: "string" } },
      prevention: { type: "array", items: { type: "string" } },
      disclaimer: { type: "string" },
    },
    required: [
      "isPlant",
      "crop",
      "disease",
      "confidence",
      "severity",
      "description",
      "symptoms",
      "causes",
      "treatment",
      "prevention",
      "disclaimer",
    ],
  },
};

export async function POST(request) {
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
            "AI analysis is not configured yet. Add OPENAI_API_KEY to .env and restart the server. Get a key from OpenAI.",
          code: "NO_API_KEY",
        },
        { status: 503 },
      );
    }

    const base64 = Buffer.from(await image.arrayBuffer()).toString("base64");
    const client = new OpenAI({ apiKey: API_KEY });

    const completion = await client.chat.completions.create({
      model: MODEL,
      temperature: 0.2,
      max_completion_tokens: 1600,
      response_format: { type: "json_schema", json_schema: responseSchema },
      messages: [
        { role: "system", content: prompt },
        {
          role: "user",
          content: [
            { type: "text", text: "Analyse this crop or leaf photo." },
            {
              type: "image_url",
              image_url: {
                url: `data:${image.type || "image/jpeg"};base64,${base64}`,
              },
            },
          ],
        },
      ],
    });

    const text = completion.choices?.[0]?.message?.content;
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
      console.error("GPT returned invalid JSON:", cleaned.slice(0, 500));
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
      provider: "openai-gpt",
      model: MODEL,
    });
  } catch (error) {
    console.error("GPT crop analysis failed:", error);

    if (error?.status === 429) {
      return NextResponse.json(
        {
          error:
            "The AI service is busy right now. Please wait a moment and try again.",
        },
        { status: 429 },
      );
    }

    if (error?.status === 401) {
      return NextResponse.json(
        {
          error:
            "The OpenAI API key is invalid. Check OPENAI_API_KEY in .env and restart the server.",
          code: "NO_API_KEY",
        },
        { status: 503 },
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
}
