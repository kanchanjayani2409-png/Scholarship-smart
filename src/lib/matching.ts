// Rule-based eligibility engine. Used by the eligibility checker, recommendations (as AI fallback and
// as the source of truth for verified rules) and dashboards. Results never guarantee selection.
export type MatchProfile = {
  education_level?: string | null;
  state?: string | null;
  category?: string | null;
  gender?: string | null;
  family_income?: number | null;
  academic_score?: number | null;
  score_type?: string | null;
  is_disabled?: boolean | null;
  preferences?: string[] | null;
};
export type MatchScholarship = {
  id: string;
  title: string;
  provider_type?: string | null;
  education_levels: string[];
  states: string[];
  categories: string[];
  genders: string[];
  income_limit: number | null;
  min_score: number | null;
  disability_only: boolean;
  deadline: string | null;
  description?: string | null;
};
export type MatchStatus = "eligible" | "possible" | "not_eligible";
export type MatchResult = {
  status: MatchStatus;
  score: number;
  reasons: string[];
  missing: string[];
  failed: string[];
  closed: boolean;
};

/** Converts a CGPA on a 10-point scale to an approximate percentage (CGPA × 9.5). */
export function toPercentage(score: number, type: string | null | undefined): number {
  return type === "cgpa" ? Math.round(score * 9.5 * 10) / 10 : score;
}

export function evaluate(p: MatchProfile, s: MatchScholarship, today = new Date()): MatchResult {
  const reasons: string[] = [];
  const missing: string[] = [];
  const failed: string[] = [];
  let checks = 0;
  let points = 0;

  const listCheck = (label: string, allowed: string[], value: string | null | undefined) => {
    if (allowed.length === 0) return;
    checks++;
    if (!value) {
      missing.push(`Add your ${label} (required: ${allowed.join(", ")})`);
      points += 0.5;
      return;
    }
    if (allowed.includes(value)) {
      reasons.push(`Your ${label} (${value}) is accepted`);
      points++;
    } else failed.push(`Open only to ${label}: ${allowed.join(", ")} — yours is ${value}`);
  };
  listCheck("education level", s.education_levels, p.education_level);
  listCheck("state", s.states, p.state);
  listCheck("category", s.categories, p.category);
  listCheck("gender", s.genders, p.gender);

  if (s.income_limit != null) {
    checks++;
    if (p.family_income == null) {
      missing.push(`Add your family income (limit ₹${s.income_limit.toLocaleString("en-IN")})`);
      points += 0.5;
    } else if (p.family_income <= s.income_limit) {
      reasons.push(`Family income is within the ₹${s.income_limit.toLocaleString("en-IN")} limit`);
      points++;
    } else
      failed.push(`Family income exceeds the ₹${s.income_limit.toLocaleString("en-IN")} limit`);
  }
  if (s.min_score != null) {
    checks++;
    if (p.academic_score == null) {
      missing.push(`Add your academic score (minimum ${s.min_score}%)`);
      points += 0.5;
    } else {
      const pct = toPercentage(p.academic_score, p.score_type);
      if (pct >= s.min_score) {
        reasons.push(`Academic score ${pct}% meets the ${s.min_score}% minimum`);
        points++;
      } else failed.push(`Academic score ${pct}% is below the ${s.min_score}% minimum`);
    }
  }
  if (s.disability_only) {
    checks++;
    if (p.is_disabled) {
      reasons.push("Open to students with disabilities");
      points++;
    } else failed.push("Only for students with a recognised disability");
  }

  const closed = s.deadline != null && new Date(s.deadline + "T23:59:59") < today;
  if (checks === 0) reasons.push("Open to all students — no specific restrictions listed");

  let score = checks === 0 ? 70 : Math.round((points / checks) * 90);
  const prefs = p.preferences ?? [];
  const text = `${s.title} ${s.description ?? ""}`.toLowerCase();
  const prefHit = prefs.find(
    (pr) =>
      text.includes(pr.toLowerCase().split(" ")[0] ?? "") ||
      (pr === "Need-based" && s.income_limit != null) ||
      (pr === "Merit-based" && s.min_score != null),
  );
  if (prefHit) {
    score += 10;
    reasons.push(`Matches your preference: ${prefHit}`);
  }
  score = Math.min(100, score);

  let status: MatchStatus = failed.length
    ? "not_eligible"
    : missing.length
      ? "possible"
      : "eligible";
  if (closed && status === "eligible") status = "possible";
  if (failed.length) score = Math.min(score, 30);
  return { status, score, reasons, missing, failed, closed };
}

export const STATUS_LABEL: Record<MatchStatus, string> = {
  eligible: "Eligible",
  possible: "Possibly Eligible",
  not_eligible: "Not Eligible",
};
