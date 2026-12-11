import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  X,
  ExternalLink,
  ArrowRight,
  GraduationCap,
  MapPin,
  Users,
  IndianRupee,
  Award,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import { PublicLayout } from "@/components/app/PublicLayout";
import { ScholarshipCard } from "@/components/app/ScholarshipCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { scholarshipsQuery, type Scholarship } from "@/lib/scholarships";
import {
  CATEGORIES,
  EDUCATION_LEVELS,
  PROVIDER_TYPES,
  STATES,
  daysUntil,
  formatINR,
} from "@/lib/constants";

export const Route = createFileRoute("/scholarships/")({
  head: () => ({
    meta: [
      { title: "Scholarship Directory – ScholarSmart" },
      {
        name: "description",
        content:
          "Browse verified scholarships by education level, state, category, provider, amount, and deadline.",
      },
      { property: "og:title", content: "Scholarship Directory – ScholarSmart" },
      {
        property: "og:description",
        content:
          "Browse verified scholarships by education level, state, category, provider, amount, and deadline.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ScholarshipsDirectory,
});

function safeExternalUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw.trim());
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch {
    return null;
  }
}

type SortOption = "featured" | "amount_desc" | "deadline_asc" | "newest";

function ScholarshipEligibilitySummary({ s }: { s: Scholarship }) {
  const levels = s.education_levels.length ? s.education_levels.join(", ") : "All education levels";
  const states = s.states.length ? s.states.join(", ") : "All India";
  const categories = s.categories.length ? s.categories.join(", ") : "All categories";

  const extraRules: string[] = [];
  if (s.genders.length > 0) extraRules.push(`${s.genders.join(" / ")} only`);
  if (s.income_limit != null) extraRules.push(`Income ≤ ${formatINR(Number(s.income_limit))}`);
  if (s.min_score != null) extraRules.push(`Min score ${s.min_score}%`);
  if (s.disability_only) extraRules.push("Students with disability");

  return (
    <div className="space-y-1.5 border-t pt-3 text-xs text-muted-foreground">
      <p className="font-semibold text-foreground">Eligibility</p>
      <div className="grid gap-1">
        <p className="flex items-start gap-1.5">
          <GraduationCap className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
          <span className="line-clamp-1">{levels}</span>
        </p>
        <p className="flex items-start gap-1.5">
          <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
          <span className="line-clamp-1">{states}</span>
        </p>
        <p className="flex items-start gap-1.5">
          <Users className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
          <span className="line-clamp-1">{categories}</span>
        </p>
        {extraRules.length > 0 && (
          <p className="flex items-start gap-1.5">
            <Award className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
            <span className="line-clamp-1">{extraRules.join(" · ")}</span>
          </p>
        )}
      </div>
      {s.eligibility_criteria && (
        <p className="line-clamp-2 pt-0.5 text-muted-foreground">{s.eligibility_criteria}</p>
      )}
    </div>
  );
}

function ScholarshipsDirectory() {
  const { data, isLoading, isError, error, refetch } = useQuery(scholarshipsQuery());

  const [search, setSearch] = useState("");
  const [educationLevel, setEducationLevel] = useState<string>("all");
  const [state, setState] = useState<string>("all");
  const [category, setCategory] = useState<string>("all");
  const [providerType, setProviderType] = useState<string>("all");
  const [openOnly, setOpenOnly] = useState(false);
  const [sort, setSort] = useState<SortOption>("featured");

  const list = useMemo(() => data ?? [], [data]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const result = list.filter((s) => {
      if (q) {
        const hay = [
          s.title,
          s.provider,
          s.provider_type,
          s.description,
          s.eligibility_criteria,
          ...s.education_levels,
          ...s.states,
          ...s.categories,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (
        educationLevel !== "all" &&
        s.education_levels.length > 0 &&
        !s.education_levels.includes(educationLevel)
      ) {
        return false;
      }

      if (state !== "all" && s.states.length > 0 && !s.states.includes(state)) {
        return false;
      }

      if (category !== "all" && s.categories.length > 0 && !s.categories.includes(category)) {
        return false;
      }

      if (providerType !== "all" && s.provider_type !== providerType) {
        return false;
      }

      if (openOnly) {
        const d = daysUntil(s.deadline);
        if (d !== null && d < 0) return false;
      }

      return true;
    });

    const sorted = [...result];
    sorted.sort((a, b) => {
      if (sort === "amount_desc") {
        return Number(b.amount) - Number(a.amount);
      }
      if (sort === "deadline_asc") {
        if (!a.deadline && !b.deadline) return 0;
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return a.deadline.localeCompare(b.deadline);
      }
      if (sort === "newest") {
        return b.created_at.localeCompare(a.created_at);
      }
      if (a.is_featured !== b.is_featured) {
        return a.is_featured ? -1 : 1;
      }
      return Number(b.amount) - Number(a.amount);
    });

    return sorted;
  }, [list, search, educationLevel, state, category, providerType, openOnly, sort]);

  const hasActiveFilters =
    search.trim() !== "" ||
    educationLevel !== "all" ||
    state !== "all" ||
    category !== "all" ||
    providerType !== "all" ||
    openOnly;

  function resetFilters() {
    setSearch("");
    setEducationLevel("all");
    setState("all");
    setCategory("all");
    setProviderType("all");
    setOpenOnly(false);
    setSort("featured");
  }

  const openDeadlinesCount = useMemo(
    () =>
      list.filter((s) => {
        const d = daysUntil(s.deadline);
        return d === null || d >= 0;
      }).length,
    [list],
  );

  const totalValue = useMemo(() => list.reduce((sum, s) => sum + Number(s.amount), 0), [list]);

  return (
    <PublicLayout>
      <section className="bg-hero text-navy-foreground">
        <div className="mx-auto max-w-7xl px-4 py-12 md:py-16">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-sm font-medium opacity-80">ScholarSmart Directory</p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-5xl">
                Explore Scholarships
              </h1>
              <p className="mt-3 text-base opacity-85 md:text-lg">
                Search verified government, private, NGO, and university scholarships. Review
                eligibility criteria, award amounts, deadlines, and official application links in
                one place.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              <div className="rounded-xl bg-background/10 px-4 py-3 backdrop-blur-sm">
                <p className="font-display text-xl font-bold tabular-nums md:text-2xl">
                  {isLoading ? "—" : list.length}
                </p>
                <p className="text-xs opacity-80">Total listed</p>
              </div>
              <div className="rounded-xl bg-background/10 px-4 py-3 backdrop-blur-sm">
                <p className="font-display text-xl font-bold tabular-nums md:text-2xl">
                  {isLoading ? "—" : openDeadlinesCount}
                </p>
                <p className="text-xs opacity-80">Open now</p>
              </div>
              <div className="rounded-xl bg-background/10 px-4 py-3 backdrop-blur-sm">
                <p className="font-display text-xl font-bold tabular-nums md:text-2xl">
                  {isLoading ? "—" : formatINR(totalValue)}
                </p>
                <p className="text-xs opacity-80">Total value</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 md:py-10">
        <Card className="p-5 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="size-4 text-primary" aria-hidden />
              <h2 className="font-display text-base font-bold">Search & filter scholarships</h2>
            </div>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetFilters}
                className="h-8 text-xs"
              >
                <X className="size-3.5" aria-hidden />
                Clear filters
              </Button>
            )}
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
            <div className="space-y-1.5 lg:col-span-2">
              <Label htmlFor="dir-search">Search</Label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <Input
                  id="dir-search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Name, provider, or eligibility..."
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dir-level">Education level</Label>
              <Select value={educationLevel} onValueChange={setEducationLevel}>
                <SelectTrigger id="dir-level">
                  <SelectValue placeholder="All levels" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All levels</SelectItem>
                  {EDUCATION_LEVELS.map((lvl) => (
                    <SelectItem key={lvl} value={lvl}>
                      {lvl}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dir-state">State</Label>
              <Select value={state} onValueChange={setState}>
                <SelectTrigger id="dir-state">
                  <SelectValue placeholder="All states" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All states</SelectItem>
                  {STATES.map((st) => (
                    <SelectItem key={st} value={st}>
                      {st}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dir-category">Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger id="dir-category">
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dir-provider">Provider type</Label>
              <Select value={providerType} onValueChange={setProviderType}>
                <SelectTrigger id="dir-provider">
                  <SelectValue placeholder="All providers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All providers</SelectItem>
                  {PROVIDER_TYPES.map((pt) => (
                    <SelectItem key={pt} value={pt}>
                      {pt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t pt-4">
            <div className="flex items-center gap-2">
              <Checkbox
                id="dir-open-only"
                checked={openOnly}
                onCheckedChange={(v) => setOpenOnly(v === true)}
              />
              <Label htmlFor="dir-open-only" className="cursor-pointer text-sm font-normal">
                Show open deadlines only
              </Label>
            </div>

            <div className="flex items-center gap-2">
              <Label htmlFor="dir-sort" className="text-sm font-normal text-muted-foreground">
                Sort by
              </Label>
              <Select value={sort} onValueChange={(v) => setSort(v as SortOption)}>
                <SelectTrigger id="dir-sort" className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="featured">Featured first</SelectItem>
                  <SelectItem value="amount_desc">Highest amount</SelectItem>
                  <SelectItem value="deadline_asc">Soonest deadline</SelectItem>
                  <SelectItem value="newest">Newly added</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground tabular-nums">
            {isLoading
              ? "Loading scholarships..."
              : `Showing ${filtered.length} of ${list.length} scholarship${list.length === 1 ? "" : "s"}`}
          </p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <IndianRupee className="size-3.5" aria-hidden />
            Always verify final terms on the official application portal
          </p>
        </div>

        {isError ? (
          <Card className="mt-6 flex flex-col items-center justify-center p-10 text-center shadow-card">
            <AlertCircle className="size-10 text-destructive" aria-hidden />
            <h3 className="mt-3 font-display text-lg font-bold">Could not load scholarships</h3>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              {error instanceof Error
                ? error.message
                : "Please check your connection and try again."}
            </p>
            <Button type="button" variant="outline" onClick={() => refetch()} className="mt-5">
              <RotateCcw className="size-4" aria-hidden />
              Try again
            </Button>
          </Card>
        ) : isLoading ? (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-80 rounded-xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <Card className="mt-6 flex flex-col items-center justify-center p-12 text-center shadow-card">
            <Search className="size-10 text-muted-foreground" aria-hidden />
            <h3 className="mt-3 font-display text-lg font-bold">
              {list.length === 0
                ? "No scholarships available yet"
                : "No scholarships match your filters"}
            </h3>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              {list.length === 0
                ? "Published scholarships will appear here once added."
                : "Try broadening your search terms or clearing one or more filters."}
            </p>
            {hasActiveFilters && (
              <Button type="button" variant="outline" onClick={resetFilters} className="mt-5">
                Reset filters
              </Button>
            )}
          </Card>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((s) => {
              const applyUrl = safeExternalUrl(s.official_link);
              return (
                <ScholarshipCard
                  key={s.id}
                  s={s}
                  footer={
                    <div className="space-y-3">
                      <ScholarshipEligibilitySummary s={s} />
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <Button variant="outline" size="sm" className="flex-1" asChild>
                          <Link to="/scholarships/$id" params={{ id: s.id }}>
                            View details
                            <ArrowRight className="size-3.5" aria-hidden />
                          </Link>
                        </Button>
                        {applyUrl ? (
                          <Button size="sm" className="flex-1" asChild>
                            <a href={applyUrl} target="_blank" rel="noopener noreferrer">
                              Apply now
                              <ExternalLink className="size-3.5" aria-hidden />
                            </a>
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="secondary"
                            className="flex-1"
                            disabled
                            title="Official application link not listed"
                          >
                            No direct link
                          </Button>
                        )}
                      </div>
                    </div>
                  }
                />
              );
            })}
          </div>
        )}
      </section>
    </PublicLayout>
  );
}
