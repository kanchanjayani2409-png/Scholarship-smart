import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PublicLayout } from "@/components/app/PublicLayout";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "Frequently Asked Questions – ScholarSmart" },
      {
        name: "description",
        content:
          "Answers to common questions about ScholarSmart eligibility checks, AI recommendations, privacy, and official applications.",
      },
    ],
  }),
  component: FaqPage,
});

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

function FaqPage() {
  return (
    <PublicLayout>
      <section className="bg-hero text-navy-foreground">
        <div className="mx-auto max-w-4xl px-4 py-14 md:py-20">
          <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">
            Frequently asked questions
          </h1>
          <p className="mt-4 max-w-2xl text-base opacity-85 md:text-lg">
            Everything you need to know about browsing scholarships, checking eligibility, and
            keeping your documents private.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 md:py-16">
        <Card className="p-6 shadow-card md:p-8">
          <Accordion type="single" collapsible>
            {faqs.map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Card>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-secondary/60 p-6">
          <div>
            <h2 className="font-display text-lg font-bold">Ready to find scholarships?</h2>
            <p className="text-sm text-muted-foreground">
              Explore open scholarships in the directory or create a free student account.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" asChild>
              <Link to="/scholarships">
                Browse directory
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild>
              <Link to="/auth" search={{ mode: "register" }}>
                Register free
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
