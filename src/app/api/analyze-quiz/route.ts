import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(request: Request) {
  console.log("API route hit");

  try {
    const { answers } = await request.json();

    const apiKey = process.env.GEMINI_API_KEY;
    console.log("API key exists:", !!apiKey);
    console.log("API Key first 10 chars:", apiKey?.substring(0, 10));

    if (!apiKey) {
      console.log("ERROR: No API key found");
      return Response.json({ error: "No API key" }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `You are VOID — Trendora's Style DNA AI.
Based on these quiz answers: ${JSON.stringify(answers)}
Return ONLY valid JSON, no markdown, no backticks:
{
  "styleDNA": "2-4 word dark identity",
  "tribe": "VOID COLLECTIVE",
  "stylePersonality": "Dark. Raw. Intentional.",
  "description": "Line one. Line two.",
  "styleAdvice": "Line one. Line two.",
  "outfitSuggestion": "2-3 specific tips."
}`;

    console.log("Calling Gemini with model: gemini-2.5-flash");
    console.log("Prompt length:", prompt.length);

    try {
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      console.log("Gemini raw response:", text);

      const clean = text.replace(/```json|```/g, "").trim();
      const data = JSON.parse(clean);

      console.log("Parsed data:", data);
      return Response.json(data);
    } catch (geminiError: any) {
      console.log("Gemini call failed with error:", geminiError?.message);
      console.log("Full error details:", JSON.stringify(geminiError, null, 2));
      throw geminiError;
    }
  } catch (error: any) {
    console.error("FULL ERROR:", error?.message || error);
    return Response.json({ error: error?.message }, { status: 500 });
  }
}