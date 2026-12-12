import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-display text-lg font-extrabold",
        light ? "text-navy-foreground" : "text-navy",
        className,
      )}
    >
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
        <GraduationCap className="size-5" aria-hidden />
      </span>
      Scholar<span className={light ? "text-sidebar-primary" : "text-primary"}>Smart</span>
    </span>
  );
}
