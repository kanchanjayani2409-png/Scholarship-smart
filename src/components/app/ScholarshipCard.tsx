import { Link } from "@tanstack/react-router";
import { CalendarClock, Building2, BadgeCheck, ShieldQuestion } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatINR, daysUntil } from "@/lib/constants";
import type { Scholarship } from "@/lib/scholarships";
import type { ReactNode } from "react";

export function VerifiedBadge({ status }: { status: string }) {
  if (status === "verified")
    return (
      <Badge className="gap-1 bg-success text-success-foreground hover:bg-success">
        <BadgeCheck className="size-3" aria-hidden />
        Verified
      </Badge>
    );
  return (
    <Badge variant="outline" className="gap-1">
      <ShieldQuestion className="size-3" aria-hidden />
      {status === "rejected" ? "Rejected" : "Unverified"}
    </Badge>
  );
}

export function DeadlineText({ deadline }: { deadline: string | null }) {
  const d = daysUntil(deadline);
  if (!deadline || d == null) return <span>No deadline listed</span>;
  const date = new Date(deadline).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  if (d < 0) return <span className="text-destructive">Closed · {date}</span>;
  return (
    <span className={d <= 14 ? "font-medium text-destructive" : ""}>
      {date} · {d} day{d === 1 ? "" : "s"} left
    </span>
  );
}

export function ScholarshipCard({ s, footer }: { s: Scholarship; footer?: ReactNode }) {
  return (
    <Card className="flex h-full flex-col gap-3 p-5 shadow-card transition hover:-translate-y-0.5">
      <div className="flex flex-wrap items-center gap-2">
        <VerifiedBadge status={s.verification_status} />
        {s.is_demo && <Badge variant="secondary">Demo data</Badge>}
        {s.is_featured && (
          <Badge className="bg-accent text-accent-foreground hover:bg-accent">Featured</Badge>
        )}
      </div>
      <div className="min-w-0">
        <Link
          to="/scholarships/$id"
          params={{ id: s.id }}
          className="font-display text-lg font-bold leading-snug hover:text-primary"
        >
          {s.title}
        </Link>
        <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
          <Building2 className="size-4 shrink-0" aria-hidden />
          {s.provider}
        </p>
      </div>
      <p className="line-clamp-2 text-sm text-muted-foreground">{s.description}</p>
      <div className="mt-auto flex items-end justify-between gap-2 pt-2">
        <div>
          <p className="text-xs text-muted-foreground">Amount</p>
          <p className="font-display text-xl font-bold text-primary">
            {formatINR(Number(s.amount))}
          </p>
        </div>
        <p className="flex items-center gap-1 text-right text-xs text-muted-foreground">
          <CalendarClock className="size-4 shrink-0" aria-hidden />
          <DeadlineText deadline={s.deadline} />
        </p>
      </div>
      {footer}
    </Card>
  );
}
