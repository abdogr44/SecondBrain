import { NextResponse } from "next/server";
import { z } from "zod";

import { classifyContent } from "@/lib/classify";
import { supabase } from "@/lib/supabaseClient";

const requestSchema = z.object({
  content: z.string().min(1),
  source: z.string().optional(),
  metadata: z.record(z.unknown()).optional()
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = requestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        id: null,
        category: "Needs Review",
        confidence: 0,
        needsReview: true,
        message: "Invalid request payload."
      },
      { status: 400 }
    );
  }

  const { content, source, metadata } = parsed.data;
  const classification = classifyContent(content);

  const { data, error } = await supabase
    .from("brain_entries")
    .insert({
      content,
      source: source ?? "manual",
      category: classification.category,
      confidence: classification.confidence,
      needs_review: classification.needsReview,
      metadata: metadata ?? {},
      rationale: classification.rationale
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json(
      {
        id: null,
        category: classification.category,
        confidence: classification.confidence,
        needsReview: true,
        message: "Supabase insert failed. Check server logs."
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    id: data.id,
    category: classification.category,
    confidence: classification.confidence,
    needsReview: classification.needsReview,
    message: classification.needsReview
      ? "Captured but flagged for review."
      : "Captured and routed successfully."
  });
}
