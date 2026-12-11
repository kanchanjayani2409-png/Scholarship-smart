import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { toast } from "sonner";
import { ArrowRight, BookmarkCheck, ExternalLink, LogOut, Sparkles, UserRound } from "lucide-react";
import { PublicLayout } from "@/components/app/PublicLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSession } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { APP_STATUSES, formatINR } from "@/lib/constants";
import { evaluate, STATUS_LABEL } from "@/lib/matching";
import { applicationsQuery, profileQuery, scholarshipsQuery } from "@/lib/scholarships";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Student Dashboard – ScholarSmart" },
      {
        name: "description",
        content: "View personalized scholarship matches and track your saved applications.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { user, ready } = useSession();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (ready && !user) {
      navigate({ to: "/auth", search: { mode: "login" }, replace: true });
    }
  }, [ready, user, navigate]);

  const { data: profile, isLoading: profileLoading } = useQuery({
    ...profileQuery(user?.id ?? ""),
    enabled: !!user?.id,
  });

  const { data: scholarships, isLoading: scholarshipsLoading } = useQuery(scholarshipsQuery());

  const { data: applications, isLoading: appsLoading } = useQuery({
    ...applicationsQuery(user?.id ?? ""),
    enabled: !!user?.id,
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("applications").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Application status updated");
      if (user) {
        queryClient.invalidateQueries({
          queryKey: ["applications", user.id],
        });
      }
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Update failed");
    },
  });

  const matches = useMemo(() => {
    if (!profile || !scholarships) return [];
    return scholarships
      .map((s) => ({ s, r: evaluate(profile, s) }))
      .filter((x) => x.r.status !== "not_eligible" && !x.r.closed)
      .sort((a, b) => b.r.score - a.r.score)
      .slice(0, 6);
  }, [profile, scholarships]);

  async function signOut() {
    await supabase.auth.signOut();
    toast.success("Signed out");
    navigate({ to: "/" });
  }

  if (!ready || !user) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-6xl px-4 py-12">
          <Skeleton className="h-32 w-full rounded-xl" />
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <Skeleton className="h-44 rounded-xl" />
            <Skeleton className="h-44 rounded-xl" />
            <Skeleton className="h-44 rounded-xl" />
          </div>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Welcome{profile?.full_name ? `, ${profile.full_name}` : ""}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Review your scholarship matches and manage your application tracker.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <Link to="/profile">
                <UserRound className="size-4" aria-hidden />
                Edit profile
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/scholarships">Browse directory</Link>
            </Button>
            <Button variant="ghost" onClick={signOut}>
              <LogOut className="size-4" aria-hidden />
              Sign out
            </Button>
          </div>
        </div>

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold">
              <Sparkles className="size-5 text-primary" aria-hidden />
              Top scholarship matches
            </h2>
            <Link
              to="/scholarships"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              All scholarships
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>

          {profileLoading || scholarshipsLoading ? (
            <div className="grid gap-4 md:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-44 rounded-xl" />
              ))}
            </div>
          ) : matches.length === 0 ? (
            <Card className="p-6 shadow-card">
              <p className="text-sm text-muted-foreground">
                Complete your student profile to unlock personalized eligibility matches, or browse
                all scholarships directly.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" asChild>
                  <Link to="/profile">Complete profile</Link>
                </Button>
                <Button size="sm" variant="outline" asChild>
                  <Link to="/scholarships">Explore directory</Link>
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {matches.map(({ s, r }) => (
                <Card key={s.id} className="flex flex-col justify-between gap-3 p-5 shadow-card">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={r.status === "eligible" ? "default" : "secondary"}>
                        {STATUS_LABEL[r.status]}
                      </Badge>
                      <span className="font-display text-sm font-bold text-primary tabular-nums">
                        {r.score}% match
                      </span>
                    </div>
                    <Link
                      to="/scholarships/$id"
                      params={{ id: s.id }}
                      className="mt-3 block font-display text-lg font-bold hover:text-primary"
                    >
                      {s.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">{s.provider}</p>
                  </div>
                  <div className="flex items-center justify-between border-t pt-3">
                    <span className="font-display font-bold text-primary tabular-nums">
                      {formatINR(Number(s.amount))}
                    </span>
                    <Link
                      to="/scholarships/$id"
                      params={{ id: s.id }}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      View details
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold">
            <BookmarkCheck className="size-5 text-primary" aria-hidden />
            Tracked applications
          </h2>

          {appsLoading ? (
            <Skeleton className="h-40 w-full rounded-xl" />
          ) : !applications || applications.length === 0 ? (
            <Card className="p-6 shadow-card">
              <p className="text-sm text-muted-foreground">
                You haven't tracked any applications yet. Open any scholarship in the directory to
                save it to your tracker.
              </p>
              <Button size="sm" className="mt-4" asChild>
                <Link to="/scholarships">Find scholarships to track</Link>
              </Button>
            </Card>
          ) : (
            <div className="grid gap-3">
              {applications.map((app) => {
                const sch = app.scholarships;
                return (
                  <Card
                    key={app.id}
                    className="flex flex-wrap items-center justify-between gap-4 p-4 shadow-card"
                  >
                    <div className="min-w-0 flex-1">
                      <Link
                        to="/scholarships/$id"
                        params={{ id: app.scholarship_id }}
                        className="font-display font-bold hover:text-primary"
                      >
                        {sch?.title ?? "Scholarship"}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {sch?.provider ?? "Provider"} · {formatINR(sch?.amount)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Select
                        value={app.status}
                        onValueChange={(value) =>
                          statusMutation.mutate({ id: app.id, status: value })
                        }
                      >
                        <SelectTrigger className="w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {APP_STATUSES.map((st) => (
                            <SelectItem key={st.value} value={st.value}>
                              {st.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {sch?.official_link && (
                        <Button variant="outline" size="sm" asChild>
                          <a href={sch.official_link} target="_blank" rel="noopener noreferrer">
                            Apply
                            <ExternalLink className="size-3.5" aria-hidden />
                          </a>
                        </Button>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </PublicLayout>
  );
}
