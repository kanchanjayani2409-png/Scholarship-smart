export const STATES = [
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Delhi",
  "Gujarat",
  "Haryana",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "West Bengal",
] as const;
export const CATEGORIES = ["General", "OBC", "SC", "ST", "EWS", "Minority"] as const;
export const EDUCATION_LEVELS = [
  "Class 11-12",
  "Diploma",
  "Undergraduate",
  "Postgraduate",
  "PhD",
] as const;
export const GENDERS = ["Female", "Male", "Other"] as const;
export const PROVIDER_TYPES = ["Government", "Private", "NGO", "University"] as const;
export const PREFERENCES = [
  "Merit-based",
  "Need-based",
  "STEM",
  "Arts & Humanities",
  "Women",
  "Sports",
  "Study abroad",
  "Research",
] as const;
export const APP_STATUSES = [
  { value: "not_started", label: "Not Started" },
  { value: "in_progress", label: "In Progress" },
  { value: "submitted", label: "Submitted" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
] as const;
export const DOC_TYPES = [
  "Marksheet",
  "Income Certificate",
  "Identity Proof",
  "Admission Proof",
  "Caste Certificate",
  "Domicile Certificate",
  "Bank Passbook",
  "Photograph",
  "Other",
] as const;
export function statusLabel(v: string): string {
  return APP_STATUSES.find((s) => s.value === v)?.label ?? v;
}
export function formatINR(n: number | null | undefined): string {
  if (n == null) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
}
export function daysUntil(date: string | null): number | null {
  if (!date) return null;
  const d = new Date(date + "T23:59:59");
  return Math.ceil((d.getTime() - Date.now()) / 86400000);
}
