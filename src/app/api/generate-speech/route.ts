import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const topic = formData.get("topic") as string;
    const description = formData.get("description") as string;
    const tone = formData.get("tone") as string;
    const duration = formData.get("duration") as string;
    const audience = formData.get("audience") as string;
    const file = formData.get("file") as File | null;

    if (!topic?.trim()) {
      return NextResponse.json({ error: "Topic is required." }, { status: 400 });
    }

    let fileContext = "";
    if (file) {
      const text = await file.text();
      fileContext = `\n\nReference file content (${file.name}):\n"""\n${text.slice(0, 8000)}\n"""`;
    }

    const systemPrompt = `You are an expert speechwriter and public speaking coach with decades of experience crafting powerful, memorable speeches for world leaders, executives, and public figures. You write speeches that are emotionally resonant, well-structured, and perfectly tailored to the audience and occasion.

When generating a speech:
- Open with a compelling hook (story, quote, surprising fact, or rhetorical question)
- Build a clear three-part structure: Introduction, Body (2-3 key points), Conclusion
- Use vivid language, metaphors, and rhetorical devices naturally
- Include pauses and emphasis cues in [brackets] where appropriate
- Close with a powerful call-to-action or memorable final line
- Match the tone and vocabulary to the target audience
- Format with clear paragraph breaks for easy reading aloud`;

    const userPrompt = `Generate a complete, professional speech on the following:

**Topic:** ${topic}

**Description / Key Points:**
${description || "No additional description provided. Use your expertise to craft a well-rounded speech."}

**Tone:** ${tone || "Professional and inspiring"}
**Estimated Duration:** ${duration || "5 minutes"} (approximately ${getDurationWords(duration)} words)
**Target Audience:** ${audience || "General public"}
${fileContext}

Please write the full speech now. Format it clearly with section breaks and [pause] or [emphasis] cues where helpful.`;

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      messages: [{ role: "user", content: userPrompt }],
      system: systemPrompt,
    });

    const speechText =
      response.content[0].type === "text" ? response.content[0].text : "";

    return NextResponse.json({
      speech: speechText,
      wordCount: speechText.split(/\s+/).length,
      tokensUsed: response.usage.input_tokens + response.usage.output_tokens,
    });
  } catch (err: unknown) {
    console.error("Speech generation error:", err);
    const message =
      err instanceof Error ? err.message : "Failed to generate speech.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

function getDurationWords(duration: string | null): string {
  const map: Record<string, string> = {
    "2 minutes": "250–300",
    "5 minutes": "600–750",
    "10 minutes": "1,200–1,500",
    "15 minutes": "1,800–2,200",
    "20 minutes": "2,400–3,000",
  };
  return map[duration ?? ""] ?? "600–750";
}
