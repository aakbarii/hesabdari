import { cn } from "@/lib/utils";

type Tone = "default" | "positive" | "negative" | "warning";

const toneClass: Record<Tone, string> = {
  default: "text-foreground",
  positive: "text-emerald-600 dark:text-emerald-400",
  negative: "text-red-600 dark:text-red-400",
  warning: "text-amber-600 dark:text-amber-400",
};

/** Compact summary tile used at the top of list pages. */
export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
  className,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <div className={cn("surface-bezel", className)}>
      <div className="surface-bezel-inner h-full p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-medium text-muted-foreground sm:text-sm">{label}</p>
          {icon ? (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-muted/60 text-muted-foreground [&_svg]:h-4 [&_svg]:w-4">
              {icon}
            </span>
          ) : null}
        </div>
        <p className={cn("mt-3 text-xl font-bold tracking-tight tabular sm:text-2xl", toneClass[tone])}>{value}</p>
        {hint ? <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p> : null}
      </div>
    </div>
  );
}
