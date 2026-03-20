import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { complaint, tone, product, action } = await req.json();

    if (!complaint) {
      return NextResponse.json({ error: "Please describe the customer's message." }, { status: 400 });
    }

    const prompt = `You are an expert customer support specialist. Write empathetic, effective support replies for the following customer message:

CUSTOMER MESSAGE:
${complaint}

PRODUCT / SERVICE: ${product || "Our service"}
TONE: ${tone || "Professional & Empathetic"}
SUGGESTED ACTION TAKEN: ${action || "Not specified"}

Write 3 distinct reply options at different empathy levels:

## ✉️ Reply 1 — Warm & Empathetic
Lead with empathy, acknowledge the frustration fully, then offer a solution. Best for upset customers who had a bad experience.

## ✉️ Reply 2 — Professional & Solution-Focused
Acknowledge the issue briefly, pivot quickly to the solution, be direct and efficient. Best for experienced customers or simple issues.

## ✉️ Reply 3 — Apologetic & Generous
Full apology, take clear ownership of the problem, offer extra goodwill (refund, credit, compensation). Best for serious issues or high-value customers.

For each reply include:
- **Tone description** (who this suits best)
- **Subject line** (if email)
- **Full reply** (natural, conversational — not stiff corporate-speak)
- **What to include** (specific details, action taken, next steps)

Rules: Never blame the customer. Never say "As a company." Don't use phrases like "We apologize for any inconvenience." Be specific, not generic. End with a clear next step.`;

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 900,
      temperature: 0.75,
    });

    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (err: unknown) {
    console.error(err);
    return NextResponse.json({ error: "Failed to generate replies." }, { status: 500 });
  }
}
