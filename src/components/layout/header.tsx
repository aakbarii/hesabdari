"use client";
import { usePathname } from "next/navigation";

import { ThemeToggle } from "./theme-toggle";
import { GlobalSearch } from "./global-search";
import { AppLogo } from "./app-logo";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/locale-provider";
import type { MessageKey } from "@/lib/i18n";

const PAGE_TITLES: Record<string, MessageKey> = {
  "": "nav.dashboard",
  transactions: "nav.transactions",
  "bank-inbox": "nav.bankInbox",
  insights: "nav.insights",
  accounts: "nav.accounts",
  budget: "nav.budget",
  debts: "nav.debts",
  assets: "nav.assets",
  goals: "nav.goals",
  reports: "nav.reports",
  nutrition: "nav.nutrition",
  fitness: "nav.fitness",
  cycle: "nav.cycle",
  selfcare: "nav.selfcare",
  sleep: "nav.sleep",
  meds: "nav.meds",
  life: "nav.life",
  habits: "nav.habits",
  focus: "nav.focus",
  growth: "nav.growth",
  journal: "nav.journal",
  travel: "nav.travel",
  maintenance: "nav.maintenance",
  groups: "nav.groups",
  settings: "nav.settings",
};

export function Header({ title }: { title: string }) {
  const pathname = usePathname();
  const { t, locale } = useLocale();
  const en = locale === "en";
  const segment = pathname.split("/")[1] || "";
  const heading = PAGE_TITLES[segment] ? t(PAGE_TITLES[segment]) : title;
  return (
    <header className="app-header sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-border/50 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/65 px-4 lg:px-8">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="lg:hidden shrink-0">
          <AppLogo size="sm" showText={false} />
        </div>
        <h1 key={heading} className="text-base font-semibold tracking-tight motion-fade-in truncate leading-tight lg:text-lg">
          {heading}
        </h1>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <GlobalSearch />
        {pathname !== "/transactions" && (
          <Button
            className="rounded-full bg-primary text-primary-foreground shadow-xs hover:bg-primary/90 border-0 h-9 px-3.5 text-xs font-semibold gap-1.5 transition-transform duration-150 active:scale-[0.97]"
            aria-label={en ? "Quick add" : "ثبت سریع"}
            title={en ? "Quick add" : "ثبت سریع"}
            onClick={() => window.dispatchEvent(new Event("ravaal:quick-add"))}
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">{en ? "Quick add" : "ثبت سریع"}</span>
          </Button>
        )}
        <div className="hidden sm:block"><ThemeToggle /></div>
      </div>
    </header>
  );
}
