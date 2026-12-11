import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { PublicLayout } from "@/components/app/PublicLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { CATEGORIES, EDUCATION_LEVELS, GENDERS, STATES } from "@/lib/constants";
import { profileQuery } from "@/lib/scholarships";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Student Profile – ScholarSmart" },
      {
        name: "description",
        content:
          "Update your academic, location, and income details for accurate scholarship matching.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, ready } = useSession();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (ready && !user) {
      navigate({ to: "/auth", search: { mode: "login" }, replace: true });
    }
  }, [ready, user, navigate]);

  const { data: profile, isLoading } = useQuery({
    ...profileQuery(user?.id ?? ""),
    enabled: !!user?.id,
  });

  const [fullName, setFullName] = useState("");
  const [educationLevel, setEducationLevel] = useState("");
  const [state, setState] = useState("");
  const [category, setCategory] = useState("");
  const [gender, setGender] = useState("");
  const [institution, setInstitution] = useState("");
  const [course, setCourse] = useState("");
  const [familyIncome, setFamilyIncome] = useState("");
  const [academicScore, setAcademicScore] = useState("");
  const [scoreType, setScoreType] = useState("percentage");
  const [isDisabled, setIsDisabled] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.full_name ?? "");
    setEducationLevel(profile.education_level ?? "");
    setState(profile.state ?? "");
    setCategory(profile.category ?? "");
    setGender(profile.gender ?? "");
    setInstitution(profile.institution ?? "");
    setCourse(profile.course ?? "");
    setFamilyIncome(profile.family_income != null ? String(profile.family_income) : "");
    setAcademicScore(profile.academic_score != null ? String(profile.academic_score) : "");
    setScoreType(profile.score_type ?? "percentage");
    setIsDisabled(Boolean(profile.is_disabled));
  }, [profile]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Not signed in");
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim(),
          education_level: educationLevel || null,
          state: state || null,
          category: category || null,
          gender: gender || null,
          institution: institution.trim() || null,
          course: course.trim() || null,
          family_income: familyIncome ? Number(familyIncome) : null,
          academic_score: academicScore ? Number(academicScore) : null,
          score_type: scoreType,
          is_disabled: isDisabled,
        })
        .eq("id", user.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Profile saved");
      if (user) {
        queryClient.invalidateQueries({ queryKey: ["profile", user.id] });
      }
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Could not save profile");
    },
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    saveMutation.mutate();
  }

  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to dashboard
        </Link>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight">Student profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Used to calculate your personalized scholarship eligibility matches.
        </p>

        {!ready || !user || isLoading ? (
          <Skeleton className="mt-6 h-96 w-full rounded-xl" />
        ) : (
          <Card className="mt-6 p-6 shadow-card md:p-8">
            <form onSubmit={onSubmit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="prof-name">Full name</Label>
                  <Input
                    id="prof-name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="prof-level">Education level</Label>
                  <Select value={educationLevel} onValueChange={setEducationLevel}>
                    <SelectTrigger id="prof-level">
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                      {EDUCATION_LEVELS.map((lvl) => (
                        <SelectItem key={lvl} value={lvl}>
                          {lvl}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="prof-state">State</Label>
                  <Select value={state} onValueChange={setState}>
                    <SelectTrigger id="prof-state">
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATES.map((st) => (
                        <SelectItem key={st} value={st}>
                          {st}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="prof-cat">Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger id="prof-cat">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="prof-gender">Gender</Label>
                  <Select value={gender} onValueChange={setGender}>
                    <SelectTrigger id="prof-gender">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      {GENDERS.map((g) => (
                        <SelectItem key={g} value={g}>
                          {g}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="prof-inst">Institution</Label>
                  <Input
                    id="prof-inst"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="School or college name"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="prof-course">Course / Stream</Label>
                  <Input
                    id="prof-course"
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    placeholder="e.g. B.Tech, B.Com"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="prof-income">Annual family income (INR)</Label>
                  <Input
                    id="prof-income"
                    type="number"
                    min={0}
                    value={familyIncome}
                    onChange={(e) => setFamilyIncome(e.target.value)}
                    placeholder="e.g. 250000"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="prof-score">Score</Label>
                    <Input
                      id="prof-score"
                      type="number"
                      step="0.1"
                      min={0}
                      max={100}
                      value={academicScore}
                      onChange={(e) => setAcademicScore(e.target.value)}
                      placeholder="e.g. 82"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="prof-score-type">Scale</Label>
                    <Select value={scoreType} onValueChange={setScoreType}>
                      <SelectTrigger id="prof-score-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="percentage">Percentage</SelectItem>
                        <SelectItem value="cgpa">CGPA (10-pt)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <Checkbox
                  id="prof-disabled"
                  checked={isDisabled}
                  onCheckedChange={(v) => setIsDisabled(v === true)}
                />
                <Label htmlFor="prof-disabled" className="cursor-pointer text-sm font-normal">
                  Student with a recognised disability (PwD)
                </Label>
              </div>

              <div className="flex items-center justify-end gap-3 border-t pt-5">
                <Button type="button" variant="outline" asChild>
                  <Link to="/scholarships">Browse scholarships</Link>
                </Button>
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Save className="size-4" aria-hidden />
                  )}
                  Save profile
                </Button>
              </div>
            </form>
          </Card>
        )}
      </div>
    </PublicLayout>
  );
}
