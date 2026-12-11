import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FileText,
  GraduationCap,
  HelpCircle,
  IndianRupee,
  MapPin,
  ShieldAlert,
  Users,
  XCircle,
  BookmarkPlus,
  Check,
  AlertCircle,
} from "lucide-react";
import { PublicLayout } from "@/components/app/PublicLayout";
import { DeadlineText, VerifiedBadge } from "@/components/app/ScholarshipCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useSession } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { formatINR } from "@/lib/constants";
import { evaluate, STATUS_LABEL } from "@/lib/matching";
import { applicationsQuery, profileQuery, scholarshipQuery } from "@/lib/scholarships";

export const Route = createFileRoute("/scholarships/$id")({
  head: () => ({
    meta: [
      { title: "Scholarship Details – ScholarSmart" },
      {
        name: "description",
        content:
          "View eligibility rules, benefits, required documents, deadline, and official application link.",
      },
    ],
  }),
  component: ScholarshipDetailPage,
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

function ScholarshipDetailPage() {
  const { id } = Route.useParams();
  const { user } = useSession();
  const queryClient = useQueryClient();

  const { data: scholarship, isLoading, isError, error, refetch } = useQuery(scholarshipQuery(id));

  const { data: profile } = useQuery({
    ...profileQuery(user?.id ?? ""),
    enabled: !!user?.id,
  });

  const { data: applications } = useQuery({
    ...applicationsQuery(user?.id ?? ""),
    enabled: !!user?.id,
  });

  const isTracked = applications?.some((app) => app.scholarship_id === id) ?? false;

  const trackMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Please login to track applications");
      const { error: insertError } = await supabase.from("applications").upsert(
        {
          user_id: user.id,
          scholarship_id: id,
          status: "not_started",
        },
        { onConflict: "user_id,scholarship_id" },
      );
      if (insertError) throw insertError;
    },
    onSuccess: () => {
      toast.success("Added to your application tracker");
      if (user) {
        queryClient.invalidateQueries({
          queryKey: ["applications", user.id],
        });
      }
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Could not save application");
    },
  });

  const applyUrl = safeExternalUrl(scholarship?.official_link);
  const match = scholarship && profile ? evaluate(profile, scholarship) : null;

  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-8 md:py-12">
        <Link
          to="/scholarships"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to scholarship directory
        </Link>

        {isError ? (
          <Card className="mt-6 flex flex-col items-center p-10 text-center shadow-card">
            <AlertCircle className="size-10 text-destructive" aria-hidden />
            <h1 className="mt-3 text-xl font-bold">Could not load scholarship details</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {error instanceof Error ? error.message : "Please try again in a moment."}
            </p>
            <Button type="button" variant="outline" onClick={() => refetch()} className="mt-5">
              Try again
            </Button>
          </Card>
        ) : isLoading ? (
          <div className="mt-6 space-y-6">
            <Skeleton className="h-48 w-full rounded-xl" />
            <div className="grid gap-6 md:grid-cols-3">
              <Skeleton className="h-64 rounded-xl md:col-span-2" />
              <Skeleton className="h-64 rounded-xl" />
            </div>
          </div>
        ) : !scholarship ? (
          <Card className="mt-6 flex flex-col items-center p-12 text-center shadow-card">
            <ShieldAlert className="size-10 text-muted-foreground" aria-hidden />
            <h1 className="mt-3 text-2xl font-bold">Scholarship not found</h1>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              This scholarship may have been removed or is no longer published.
            </p>
            <Button asChild className="mt-6">
              <Link to="/scholarships">Browse all scholarships</Link>
            </Button>
          </Card>
        ) : (
          <div className="mt-6 space-y-6">
            <Card className="p-6 shadow-card md:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <VerifiedBadge status={scholarship.verification_status} />
                <Badge variant="outline">{scholarship.provider_type}</Badge>
                {scholarship.is_demo && <Badge variant="secondary">Demo data</Badge>}
                {scholarship.is_featured && (
                  <Badge className="bg-accent text-accent-foreground hover:bg-accent">
                    Featured
                  </Badge>
                )}
              </div>

              <h1 className="mt-4 text-2xl font-extrabold tracking-tight md:text-4xl">
                {scholarship.title}
              </h1>
              <p className="mt-2 flex items-center gap-2 text-base text-muted-foreground">
                <Building2 className="size-4 shrink-0" aria-hidden />
                {scholarship.provider}
              </p>

              <div className="mt-6 grid gap-4 border-t pt-6 sm:grid-cols-3">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <IndianRupee className="size-3.5" aria-hidden />
                    Award amount
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-primary tabular-nums">
                    {formatINR(Number(scholarship.amount))}
                  </p>
                  {scholarship.amount_note && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {scholarship.amount_note}
                    </p>
                  )}
                </div>

                <div>
                  <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <CalendarClock className="size-3.5" aria-hidden />
                    Application deadline
                  </p>
                  <p className="mt-1 text-base font-semibold">
                    <DeadlineText deadline={scholarship.deadline} />
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  {applyUrl ? (
                    <Button size="lg" asChild>
                      <a href={applyUrl} target="_blank" rel="noopener noreferrer">
                        Apply on official site
                        <ExternalLink className="size-4" aria-hidden />
                      </a>
                    </Button>
                  ) : (
                    <Button size="lg" variant="secondary" disabled>
                      Official link not listed
                    </Button>
                  )}

                  {user ? (
                    <Button
                      size="lg"
                      variant={isTracked ? "secondary" : "outline"}
                      disabled={isTracked || trackMutation.isPending}
                      onClick={() => trackMutation.mutate()}
                    >
                      {isTracked ? (
                        <>
                          <Check className="size-4" aria-hidden />
                          Tracked
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="size-4" aria-hidden />
                          Track application
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button size="lg" variant="outline" asChild>
                      <Link to="/auth" search={{ mode: "register" }}>
                        Track in account
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            </Card>

            {match && (
              <Alert>
                {match.status === "eligible" ? (
                  <CheckCircle2 className="size-4 text-success" />
                ) : match.status === "possible" ? (
                  <HelpCircle className="size-4 text-warning" />
                ) : (
                  <XCircle className="size-4 text-destructive" />
                )}
                <AlertTitle>
                  Your profile check: {STATUS_LABEL[match.status]} ({match.score}% match)
                </AlertTitle>
                <AlertDescription className="mt-1 space-y-1">
                  {match.reasons.length > 0 && <p>Matched: {match.reasons.join(" · ")}</p>}
                  {match.missing.length > 0 && (
                    <p>
                      Missing profile details: {match.missing.join(" · ")}{" "}
                      <Link to="/profile" className="font-medium underline">
                        Update profile
                      </Link>
                    </p>
                  )}
                  {match.failed.length > 0 && <p>Does not meet: {match.failed.join(" · ")}</p>}
                </AlertDescription>
              </Alert>
            )}

            <div className="grid gap-6 md:grid-cols-3">
              <div className="space-y-6 md:col-span-2">
                <Card className="p-6 shadow-card">
                  <h2 className="font-display text-xl font-bold">Overview</h2>
                  <p className="mt-3 leading-relaxed text-muted-foreground">
                    {scholarship.description || "No additional overview provided by the listing."}
                  </p>

                  {scholarship.benefits && (
                    <>
                      <h3 className="mt-6 font-display text-base font-bold">Benefits & coverage</h3>
                      <p className="mt-2 leading-relaxed text-muted-foreground">
                        {scholarship.benefits}
                      </p>
                    </>
                  )}
                </Card>

                <Card className="p-6 shadow-card">
                  <h2 className="font-display text-xl font-bold">Eligibility criteria</h2>
                  {scholarship.eligibility_criteria && (
                    <p className="mt-3 leading-relaxed text-muted-foreground">
                      {scholarship.eligibility_criteria}
                    </p>
                  )}
                  <dl className="mt-5 grid gap-4 border-t pt-5 sm:grid-cols-2">
                    <div>
                      <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <GraduationCap className="size-3.5" aria-hidden />
                        Education levels
                      </dt>
                      <dd className="mt-1 text-sm font-medium">
                        {scholarship.education_levels.length
                          ? scholarship.education_levels.join(", ")
                          : "Open to all levels"}
                      </dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <MapPin className="size-3.5" aria-hidden />
                        Eligible states
                      </dt>
                      <dd className="mt-1 text-sm font-medium">
                        {scholarship.states.length ? scholarship.states.join(", ") : "All India"}
                      </dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <Users className="size-3.5" aria-hidden />
                        Categories
                      </dt>
                      <dd className="mt-1 text-sm font-medium">
                        {scholarship.categories.length
                          ? scholarship.categories.join(", ")
                          : "All categories"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-muted-foreground">
                        Gender eligibility
                      </dt>
                      <dd className="mt-1 text-sm font-medium">
                        {scholarship.genders.length
                          ? scholarship.genders.join(", ")
                          : "All genders"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-muted-foreground">
                        Annual family income limit
                      </dt>
                      <dd className="mt-1 text-sm font-medium tabular-nums">
                        {scholarship.income_limit != null
                          ? `Up to ${formatINR(Number(scholarship.income_limit))}`
                          : "No income limit listed"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-muted-foreground">
                        Minimum academic score
                      </dt>
                      <dd className="mt-1 text-sm font-medium tabular-nums">
                        {scholarship.min_score != null
                          ? `${scholarship.min_score}%`
                          : "No minimum score listed"}
                      </dd>
                    </div>
                    {scholarship.disability_only && (
                      <div className="sm:col-span-2">
                        <dt className="text-xs font-medium text-muted-foreground">
                          Special requirement
                        </dt>
                        <dd className="mt-1 text-sm font-medium">
                          Reserved for students with a recognised disability
                        </dd>
                      </div>
                    )}
                  </dl>
                </Card>
              </div>

              <div className="space-y-6">
                <Card className="p-6 shadow-card">
                  <h2 className="flex items-center gap-2 font-display text-lg font-bold">
                    <FileText className="size-4 text-primary" aria-hidden />
                    Required documents
                  </h2>
                  {scholarship.required_documents.length > 0 ? (
                    <ul className="mt-4 space-y-2.5 text-sm">
                      {scholarship.required_documents.map((doc) => (
                        <li key={doc} className="flex items-start gap-2 text-muted-foreground">
                          <CheckCircle2
                            className="mt-0.5 size-4 shrink-0 text-primary"
                            aria-hidden
                          />
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm text-muted-foreground">
                      Check the official website for the complete document checklist.
                    </p>
                  )}
                </Card>

                <Card className="bg-secondary/60 p-6 shadow-card">
                  <h2 className="font-display text-base font-bold">Before you apply</h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    ScholarSmart does not submit applications on your behalf. Always complete your
                    submission on the scholarship provider's official portal and confirm the latest
                    deadline.
                  </p>
                  {applyUrl && (
                    <Button className="mt-4 w-full" asChild>
                      <a href={applyUrl} target="_blank" rel="noopener noreferrer">
                        Go to official website
                        <ExternalLink className="size-4" aria-hidden />
                      </a>
                    </Button>
                  )}
                </Card>
              </div>
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
