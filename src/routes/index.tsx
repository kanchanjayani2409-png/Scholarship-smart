import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Sparkles,
  Search,
  ClipboardCheck,
  Bell,
  FileLock2,
  Bot,
  LineChart,
  UserRound,
  ArrowRight,
  Quote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import { PublicLayout } from "@/components/app/PublicLayout";
import { ScholarshipCard } from "@/components/app/ScholarshipCard";
import { scholarshipsQuery } from "@/lib/scholarships";
import { formatINR } from "@/lib/constants";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ScholarSmart – AI-Driven Smart Scholarship Portal" },
      {
        name: "description",
        content:
          "Find scholarships you may qualify for, check eligibility in minutes and track every application in one place.",
      },
      { property: "og:title", content: "ScholarSmart – AI-Driven Smart Scholarship Portal" },
      {
        property: "og:description",
        content:
          "Find scholarships, check eligibility and track applications with AI-powered guidance.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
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
const benefits = [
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
const testimonials = [
  {
    name: "Ananya R.",
    role: "B.Tech student (sample)",
    text: "I found three scholarships I'd never heard of, and the missing-documents list saved me hours.",
  },
  {
    name: "Rahul M.",
    role: "B.Com student (sample)",
    text: "The deadline reminders kept me on track. I finally applied before the last date.",
  },
  {
    name: "Fatima S.",
    role: "M.Sc student (sample)",
    text: "The eligibility checker explained exactly why I didn't qualify for one, so I focused on the others.",
  },
];
const faqs = [
  {
    q: "Does ScholarSmart guarantee I'll get a scholarship?",
    a: "No. Matches and eligibility results are guidance based on the published rules. Final selection is always made by the scholarship provider.",
  },
  {
    q: "Does ScholarSmart submit applications for me?",
    a: "No. You apply on each scholarship's official website. The tracker helps you record what you've done and what's next.",
  },
  {
    q: "How does the AI recommendation work?",
    a: "A rule engine first checks your profile against each scholarship's criteria. AI then writes a plain-language explanation using only those facts. If AI is unavailable, you still get rule-based matches.",
  },
  {
    q: "Who can see my documents and income details?",
    a: "Only you. Documents are stored privately and never shared publicly. Administrators manage listings and accounts but cannot open your document files.",
  },
  {
    q: "What does “Demo data” mean?",
    a: "Some listings are sample records to show how the portal works. Always confirm details on the official website.",
  },
];

function Index() {
  const { data, isLoading } = useQuery(scholarshipsQuery());
  const list = data ?? [];
  const featured = list.filter((s) => s.is_featured).slice(0, 3);
  const total = list.reduce((a, s) => a + Number(s.amount), 0);
  const providers = new Set(list.map((s) => s.provider)).size;
  return (
    <PublicLayout>
      <section className="bg-hero text-navy-foreground">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 md:py-24 lg:grid-cols-2">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-background/10 px-3 py-1 text-sm">
              <Sparkles className="size-4" aria-hidden />
              AI-driven scholarship guidance
            </p>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight md:text-6xl">
              Find the scholarships you're made for.
            </h1>
            <p className="mt-5 max-w-xl text-lg opacity-85">
              ScholarSmart matches your profile to scholarship rules, explains every recommendation
              and helps you track applications until the deadline.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" variant="secondary" asChild>
                <Link to="/auth" search={{ mode: "register" }}>
                  Register free <ArrowRight />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-navy-foreground/40 bg-transparent text-navy-foreground hover:bg-background/10 hover:text-navy-foreground"
                asChild
              >
                <Link to="/auth" search={{ mode: "login" }}>
                  Login
                </Link>
              </Button>
            </div>
          </div>
          <Card className="mx-auto w-full max-w-md space-y-3 p-5 shadow-card">
            <p className="text-sm font-semibold text-muted-foreground">Your top matches</p>
            {[
              { t: "Merit Scholarship for STEM", s: 92, c: "Eligible" },
              { t: "Women in Engineering Grant", s: 78, c: "Possibly Eligible" },
              { t: "State Post-Matric Scholarship", s: 71, c: "Possibly Eligible" },
            ].map((m) => (
              <div key={m.t} className="rounded-lg border p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-semibold">{m.t}</p>
                  <span className="font-display font-bold text-primary">{m.s}%</span>
                </div>
                <div className="mt-2 h-1.5 rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${m.s}%` }} />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">{m.c} · illustration</p>
              </div>
            ))}
          </Card>
        </div>
      </section>

      <section className="mx-auto -mt-8 grid max-w-5xl grid-cols-2 gap-4 px-4 md:grid-cols-4">
        {[
          { k: "Scholarships listed", v: isLoading ? null : String(list.length) },
          { k: "Total value listed", v: isLoading ? null : formatINR(total) },
          { k: "Providers", v: isLoading ? null : String(providers) },
          { k: "Eligibility outcomes", v: "3" },
        ].map((s) => (
          <Card key={s.k} className="p-4 text-center shadow-card">
            {s.v == null ? (
              <Skeleton className="mx-auto h-7 w-16" />
            ) : (
              <p className="font-display text-2xl font-extrabold text-primary">{s.v}</p>
            )}
            <p className="text-xs text-muted-foreground">{s.k}</p>
          </Card>
        ))}
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="text-3xl font-bold">One portal for your entire scholarship journey</h2>
        <p className="mt-3 max-w-3xl text-muted-foreground">
          ScholarSmart brings verified scholarship listings, a transparent eligibility engine and an
          AI assistant together, so you spend less time searching and more time applying.
        </p>
      </section>

      <section id="how" className="bg-secondary/60 py-16">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-3xl font-bold">How it works</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <Card key={s.title} className="p-5 shadow-card">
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
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="text-3xl font-bold">Why students use ScholarSmart</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {benefits.map((b) => (
            <div key={b.title} className="flex gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
                <b.icon className="size-6" aria-hidden />
              </span>
              <div>
                <h3 className="font-bold">{b.title}</h3>
                <p className="text-sm text-muted-foreground">{b.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-secondary/60 py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl font-bold">Featured scholarships</h2>
            <Button variant="outline" asChild>
              <Link to="/scholarships">
                Browse all <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {isLoading ? (
              [1, 2, 3].map((i) => <Skeleton key={i} className="h-60" />)
            ) : featured.length ? (
              featured.map((s) => <ScholarshipCard key={s.id} s={s} />)
            ) : (
              <p className="text-muted-foreground">No featured scholarships yet.</p>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="text-3xl font-bold">What students say</h2>
        <p className="mt-1 text-sm text-muted-foreground">Sample testimonials for demonstration.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {testimonials.map((t) => (
            <Card key={t.name} className="p-6 shadow-card">
              <Quote className="size-6 text-purple" aria-hidden />
              <p className="mt-3">{t.text}</p>
              <p className="mt-4 font-semibold">{t.name}</p>
              <p className="text-xs text-muted-foreground">{t.role}</p>
            </Card>
          ))}
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl px-4 pb-20">
        <h2 className="text-3xl font-bold">Frequently asked questions</h2>
        <Accordion type="single" collapsible className="mt-6">
          {faqs.map((f) => (
            <AccordionItem key={f.q} value={f.q}>
              <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </PublicLayout>
  );
}
