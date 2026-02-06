import { z } from "zod";

export type Category = "People" | "Projects" | "Ideas" | "Admin" | "Needs Review";

export interface ClassificationResult {
  category: Category;
  confidence: number;
  rationale: string;
  needsReview: boolean;
}

const llmResponseSchema = z.object({
  category: z.string(),
  confidence: z.number().min(0).max(1).optional(),
  rationale: z.string().optional()
});

export function parseLlmResponse(raw: string): ClassificationResult {
  const cleaned = raw.replace(/```json|```/g, "").trim();
  const parsed = llmResponseSchema.safeParse(JSON.parse(cleaned));

  if (!parsed.success) {
    return {
      category: "Needs Review",
      confidence: 0,
      rationale: "Malformed LLM response.",
      needsReview: true
    };
  }

  const category = normalizeCategory(parsed.data.category);
  const confidence = parsed.data.confidence ?? 0.5;
  const needsReview = category === "Needs Review" || confidence < 0.55;

  return {
    category,
    confidence,
    rationale: parsed.data.rationale ?? "",
    needsReview
  };
}

export function classifyContent(content: string): ClassificationResult {
  const lowered = content.toLowerCase();

  if (lowered.includes("meeting") || lowered.includes("intro")) {
    return {
      category: "People",
      confidence: 0.72,
      rationale: "Mentions people-related context.",
      needsReview: false
    };
  }

  if (lowered.includes("project") || lowered.includes("milestone")) {
    return {
      category: "Projects",
      confidence: 0.78,
      rationale: "References project milestones.",
      needsReview: false
    };
  }

  if (lowered.includes("idea") || lowered.includes("brainstorm")) {
    return {
      category: "Ideas",
      confidence: 0.74,
      rationale: "Contains ideation language.",
      needsReview: false
    };
  }

  if (lowered.includes("invoice") || lowered.includes("admin")) {
    return {
      category: "Admin",
      confidence: 0.7,
      rationale: "Matches admin-related keywords.",
      needsReview: false
    };
  }

  return {
    category: "Needs Review",
    confidence: 0.4,
    rationale: "No clear category found.",
    needsReview: true
  };
}

function normalizeCategory(input: string): Category {
  const normalized = input.trim().toLowerCase();

  if (normalized.startsWith("people")) {
    return "People";
  }
  if (normalized.startsWith("project")) {
    return "Projects";
  }
  if (normalized.startsWith("idea")) {
    return "Ideas";
  }
  if (normalized.startsWith("admin")) {
    return "Admin";
  }

  return "Needs Review";
}
