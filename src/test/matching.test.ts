import { describe, it, expect } from "vitest";
import { evaluate, toPercentage, type MatchScholarship } from "@/lib/matching";

const base: MatchScholarship = {
  id: "1",
  title: "Test",
  education_levels: ["Undergraduate"],
  states: [],
  categories: ["SC", "ST"],
  genders: [],
  income_limit: 250000,
  min_score: 60,
  disability_only: false,
  deadline: "2099-01-01",
};

describe("evaluate", () => {
  it("is Eligible when every rule is met", () => {
    const r = evaluate(
      {
        education_level: "Undergraduate",
        category: "SC",
        family_income: 200000,
        academic_score: 75,
      },
      base,
    );
    expect(r.status).toBe("eligible");
  });
  it("is Possibly Eligible when information is missing", () => {
    const r = evaluate({ education_level: "Undergraduate", category: "SC" }, base);
    expect(r.status).toBe("possible");
    expect(r.missing.length).toBe(2);
  });
  it("is Not Eligible when income exceeds the limit", () => {
    const r = evaluate(
      {
        education_level: "Undergraduate",
        category: "SC",
        family_income: 300000,
        academic_score: 75,
      },
      base,
    );
    expect(r.status).toBe("not_eligible");
  });
  it("converts CGPA to percentage for the minimum score rule", () => {
    expect(toPercentage(7, "cgpa")).toBe(66.5);
    const r = evaluate(
      {
        education_level: "Undergraduate",
        category: "ST",
        family_income: 1,
        academic_score: 6,
        score_type: "cgpa",
      },
      base,
    );
    expect(r.status).toBe("not_eligible");
  });
  it("never marks a closed scholarship as Eligible", () => {
    const r = evaluate(
      { education_level: "Undergraduate", category: "SC", family_income: 1, academic_score: 90 },
      { ...base, deadline: "2000-01-01" },
    );
    expect(r.status).toBe("possible");
    expect(r.closed).toBe(true);
  });
});
