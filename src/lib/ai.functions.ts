import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { evaluate, type MatchResult } from "./matching";
import { runText, describeAiError } from "./ai.server";

export type Recommendation = MatchResult & {
  id: string;
  title: string;
  provider: string;
  amount: number;
  deadline: string | null;
  official_link: string | null;
  verification_status: string;
  explanation: string;
};

export const getRecommendations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [{ data: profile }, { data: list, error }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase.from("scholarships").select("*").eq("is_published", true),
    ]);
    if (error) throw new Error("Could not load scholarships");
    if (!profile) throw new Error("Profile not found");
    const ranked = (list ?? [])
      .map((s) => ({ s, r: evaluate(profile, s) }))
      .filter((x) => x.r.status !== "not_eligible" && !x.r.closed)
      .sort((a, b) => b.r.score - a.r.score)
      .slice(0, 8);

    const base: Recommendation[] = ranked.map(({ s, r }) => ({
      ...r,
      id: s.id,
      title: s.title,
      provider: s.provider,
      amount: Number(s.amount),
      deadline: s.deadline,
      official_link: s.official_link,
      verification_status: s.verification_status,
      explanation:
        r.status === "eligible"
          ? `Your profile meets every listed rule: ${r.reasons.join("; ")}.`
          : `This is a potential match. ${r.reasons.join("; ") || "Some rules match"}. Still needed: ${r.missing.join("; ")}.`,
    }));
    if (base.length === 0) return { items: base, source: "rules" as const, notice: null };

    try {
      const studentSummary = {
        education_level: profile.education_level,
        course: profile.course,
        degree_year: profile.year_of_study,
        state: profile.state,
        category: profile.category,
        gender: profile.gender,
        family_income: profile.family_income,
        academic_score: profile.academic_score,
        score_type: profile.score_type,
        skills: profile.skills,
        preferences: profile.preferences,
      };
      const payload = ranked.map(({ s, r }) => ({
        id: s.id,
        title: s.title,
        provider: s.provider,
        description: s.description,
        eligibility: s.eligibility_criteria,
        rule_status: r.status,
        matched: r.reasons,
        missing: r.missing,
      }));
      const out = await runText(
        "You explain scholarship matches to Indian students. Use ONLY the facts given. For each scholarship write 2-3 friendly sentences explaining why it fits the student's profile and what to check. If rule_status is 'possible', clearly say it is a potential match and name what is missing. Never promise selection or funding. Never invent amounts, dates or rules.",
        [
          {
            role: "user",
            content: JSON.stringify({ student: studentSummary, scholarships: payload }),
          },
        ],
        {
          name: "explanations",
          schema: {
            type: "object",
            additionalProperties: false,
            required: ["items"],
            properties: {
              items: {
                type: "array",
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["id", "explanation"],
                  properties: { id: { type: "string" }, explanation: { type: "string" } },
                },
              },
            },
          },
        },
      );
      const parsed = z
        .object({ items: z.array(z.object({ id: z.string(), explanation: z.string() })) })
        .parse(JSON.parse(out));
      const map = new Map(parsed.items.map((i) => [i.id, i.explanation]));
      return {
        items: base.map((b) => ({ ...b, explanation: map.get(b.id) ?? b.explanation })),
        source: "ai" as const,
        notice: null,
      };
    } catch (e) {
      return {
        items: base,
        source: "rules" as const,
        notice: describeAiError(e) + " Showing rule-based matches instead.",
      };
    }
  });

const chatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(2000),
      }),
    )
    .min(1)
    .max(20),
});

export const askAssistant = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => chatSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { data: list } = await context.supabase
      .from("scholarships")
      .select(
        "id,title,provider,provider_type,amount,amount_note,education_levels,states,categories,genders,income_limit,min_score,eligibility_criteria,benefits,required_documents,deadline,official_link,verification_status,is_demo",
      )
      .eq("is_published", true);
    const today = new Date().toISOString().slice(0, 10);
    const instructions = `You are the ScholarSmart assistant. Today is ${today}. Answer questions about scholarships, documents, deadlines and application procedures.
Rules:
- Use ONLY the scholarship records below for any scholarship-specific fact (names, amounts, deadlines, eligibility, documents, links). If something is not in the records, say you don't have that information and suggest checking the official website.
- Records with is_demo=true are demo data; mention that when citing them. Mention verification_status when relevant.
- General guidance (how to prepare documents, typical steps) is fine but label it as general advice.
- Never guarantee selection or funding. ScholarSmart does not submit applications; students apply on official websites.
- Use concise markdown.
SCHOLARSHIP RECORDS:
${JSON.stringify(list ?? [])}`;
    try {
      const reply = await runText(instructions, data.messages);
      return { reply, error: null };
    } catch (e) {
      return { reply: null, error: describeAiError(e) };
    }
  });
