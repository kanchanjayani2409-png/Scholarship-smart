import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, MailCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Logo } from "@/components/app/Logo";

type Mode = "login" | "register" | "forgot";
export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { mode?: Mode } => {
    const m = s["mode"];
    return m === "login" || m === "register" || m === "forgot" ? { mode: m } : {};
  },
  head: () => ({
    meta: [
      { title: "Login or register – ScholarSmart" },
      { name: "description", content: "Sign in to ScholarSmart or create a free student account." },
      { property: "og:title", content: "Login or register – ScholarSmart" },
      {
        property: "og:description",
        content: "Sign in to ScholarSmart or create a free student account.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const emailSchema = z.string().trim().email("Enter a valid email").max(255);
const passwordSchema = z.string().min(8, "Use at least 8 characters").max(72);

function AuthPage() {
  const { mode = "login" } = Route.useSearch();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/dashboard", replace: true });
    });
  }, [navigate]);
  useEffect(() => {
    setError(null);
    setSent(null);
  }, [mode]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const em = emailSchema.safeParse(email);
    if (!em.success) return setError(em.error.issues[0]?.message ?? "Invalid email");
    setBusy(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(em.data, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setSent("If an account exists for that email, a password reset link is on its way.");
        return;
      }
      const pw = passwordSchema.safeParse(password);
      if (!pw.success) return setError(pw.error.issues[0]?.message ?? "Invalid password");
      if (mode === "register") {
        const n = z.string().trim().min(2, "Enter your full name").max(100).safeParse(name);
        if (!n.success) return setError(n.error.issues[0]?.message ?? "Invalid name");
        const { data, error } = await supabase.auth.signUp({
          email: em.data,
          password: pw.data,
          options: { emailRedirectTo: window.location.origin, data: { full_name: n.data } },
        });
        if (error) throw error;
        if (data.session) navigate({ to: "/profile" });
        else setSent("Check your email to confirm your account, then log in.");
        return;
      }
      const { error } = await supabase.auth.signInWithPassword({
        email: em.data,
        password: pw.data,
      });
      if (error) throw error;
      toast.success("Welcome back!");
      navigate({ to: "/dashboard" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  const titles: Record<Mode, string> = {
    login: "Welcome back",
    register: "Create your student account",
    forgot: "Reset your password",
  };
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden bg-hero p-12 text-navy-foreground lg:flex lg:flex-col lg:justify-between">
        <Link to="/">
          <Logo light />
        </Link>
        <div>
          <h2 className="text-4xl font-extrabold">Your scholarship journey, organised.</h2>
          <p className="mt-4 max-w-md opacity-80">
            Personalised matches, transparent eligibility checks and deadline reminders — all in one
            secure place.
          </p>
        </div>
        <p className="text-sm opacity-60">Recommendations never guarantee selection or funding.</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <Card className="w-full max-w-md p-8 shadow-card">
          <Link to="/" className="lg:hidden">
            <Logo />
          </Link>
          <h1 className="mt-4 text-2xl font-bold lg:mt-0">{titles[mode]}</h1>
          {sent ? (
            <Alert className="mt-6">
              <MailCheck className="size-4" />
              <AlertDescription>{sent}</AlertDescription>
            </Alert>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
              {mode === "register" && (
                <div className="space-y-2">
                  <Label htmlFor="name">Full name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    required
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
              {mode !== "forgot" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    {mode === "login" && (
                      <Link
                        to="/auth"
                        search={{ mode: "forgot" }}
                        className="text-sm text-primary hover:underline"
                      >
                        Forgot password?
                      </Link>
                    )}
                  </div>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    required
                  />
                </div>
              )}
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
              <Button type="submit" className="w-full" disabled={busy}>
                {busy && <Loader2 className="animate-spin" />}
                {mode === "login" ? "Login" : mode === "register" ? "Register" : "Send reset link"}
              </Button>
            </form>
          )}
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "login" ? (
              <>
                New here?{" "}
                <Link to="/auth" search={{ mode: "register" }} className="font-medium text-primary">
                  Create an account
                </Link>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <Link to="/auth" search={{ mode: "login" }} className="font-medium text-primary">
                  Login
                </Link>
              </>
            )}
          </p>
        </Card>
      </div>
    </div>
  );
}
