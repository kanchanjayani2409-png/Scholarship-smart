import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bell,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  FileLock2,
  HelpCircle,
  LineChart,
  Search,
  Sparkles,
  UserRound,
  XCircle,
} from "lucide-react";
import { PublicLayout } from "@/components/app/PublicLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How It Works – ScholarSmart" },
      {
        name: "description",
        content:
          "Learn how ScholarSmart matches your profile to scholarship eligibility rules and helps you track applications.",
      },
    ],
  }),
  component: HowItWorksPage,
});

const steps = [
  {
    icon: UserRound,
    title: "Build your profile",
    text: "Tell us about your studies, location, category and family income once.",
  },
  {
    icon: Sparkles,
    title: "Get matched",
    text: "Our engine compares your profile with every scholarship's rules and explains each match.",
  },
  {
    icon: ClipboardCheck,
    title: "Check eligibility",
    text: "See Eligible, Possibly Eligible or Not Eligible with clear reasons.",
  },
  {
    icon: LineChart,
    title: "Apply & track",
    text: "Apply on the official website, then track status, notes and deadlines here.",
  },
];

const outcomes = [
  {
    icon: CheckCircle2,
    tone: "text-success",
    title: "Eligible",
    description:
      "Every published rule on education level, state, category, gender, income, and academic score is satisfied by your profile.",
  },
  {
    icon: HelpCircle,
    tone: "text-warning",
    title: "Possibly Eligible",
    description:
      "No rules have failed, but your profile is missing one or more fields needed to confirm full eligibility.",
  },
  {
    icon: XCircle,
    tone: "text-destructive",
    title: "Not Eligible",
    description:
      "At least one published rule does not match your current profile, shown clearly so you can focus elsewhere.",
  },
];

const features = [
  {
    icon: Search,
    title: "One searchable directory",
    text: "Filter by level, state, category, income limit, provider, amount and deadline.",
  },
  {
    icon: Bot,
    title: "AI assistant",
    text: "Ask about documents and deadlines — answers come only from listings in the portal.",
  },
  {
    icon: Bell,
    title: "Deadline reminders",
    text: "Never miss a closing date with in-app reminders for saved scholarships.",
  },
  {
    icon: FileLock2,
    title: "Private document vault",
    text: "Store marksheets and certificates securely; only you can open them.",
  },
];

function HowItWorksPage() {
  return (
    <PublicLayout>
      <section className="bg-hero text-navy-foreground">
        <div className="mx-auto max-w-5xl px-4 py-14 md:py-20">
          <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">
            How ScholarSmart works
          </h1>
          <p className="mt-4 max-w-2xl text-base opacity-85 md:text-lg">
            From profile setup to official submission, ScholarSmart turns scattered scholarship
            rules into clear, step-by-step guidance.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button size="lg" variant="secondary" asChild>
              <Link to="/scholarships">
                Browse scholarships
                <ArrowRight />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-navy-foreground/40 bg-transparent text-navy-foreground hover:bg-background/10 hover:text-navy-foreground"
              asChild
            >
              <Link to="/auth" search={{ mode: "register" }}>
                Create free account
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-2xl font-bold md:text-3xl">Four simple steps</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Card key={s.title} className="p-6 shadow-card">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
                  <s.icon className="size-5" aria-hidden />
                </span>
                <span className="text-sm font-semibold text-muted-foreground">Step {i + 1}</span>
              </div>
              <h3 className="mt-4 font-bold">{s.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="bg-secondary/60 py-14">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-2xl font-bold md:text-3xl">Transparent eligibility outcomes</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Every recommendation is backed by a rule-based check first, never a black box.
          </p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {outcomes.map((o) => (
              <Card key={o.title} className="p-6 shadow-card">
                <o.icon className={`size-6 ${o.tone}`} aria-hidden />
                <h3 className="mt-3 font-bold">{o.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{o.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-2xl font-bold md:text-3xl">Everything in one place</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {features.map((f) => (
            <div key={f.title} className="flex gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
                <f.icon className="size-6" aria-hidden />
              </span>
              <div>
                <h3 className="font-bold">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}
