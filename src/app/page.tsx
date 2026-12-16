"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Settings2,
  AlertTriangle,
  Target,
  LineChart,
  Sunrise,
  ArrowLeft,
  RefreshCw,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { useLocale } from "@/components/locale-provider";
import type { MessageKey } from "@/lib/i18n";
import {
  formatToman,
  formatJalaliDate,
  getJalaliMonthName,
} from "@/lib/format";
import {
  DASHBOARD_WIDGETS,
  type DashboardWidgetId,
} from "@/lib/constants";
import dynamic from "next/dynamic";
import { toast } from "sonner";

const ExpenseCategoryChart = dynamic(
  () =>
    import("@/components/dashboard/expense-category-chart").then(
      (m) => m.ExpenseCategoryChart
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-64 animate-pulse rounded-xl bg-muted/50" />
    ),
  }
);

interface DashboardData {
  totalBalance: number;
  monthly: { income: number; expense: number; balance: number };
  recent: Array<{
    id: string;
    type: string;
    amount: number;
    description: string | null;
    date: string;
    accountName: string | null;
    categoryName: string | null;
    categoryColor: string | null;
  }>;
  expenses: Array<{
    categoryName: string | null;
    color: string | null;
    total: number;
  }>;
  forecast: {
    projectedIncome: number;
    projectedExpense: number;
    projectedBalance: number;
    avgIncome: number;
    avgExpense: number;
    daysElapsed: number;
    daysInMonth: number;
  };
  anomalies: Array<{
    categoryName: string;
    color: string;
    current: number;
    average: number;
    percentAbove: number;
  }>;
  savingsGoals: Array<{
    id: string;
    name: string;
    targetAmount: number;
    currentAmount: number;
    percent: number;
    color: string;
  }>;
  purchaseGoals: Array<{
    id: string;
    name: string;
    targetAmount: number;
    currentAmount: number;
    percent: number;
    color: string;
  }>;
  lifeSummary?: {
    todos: { total: number; today: number; overdue: number };
    routines: { dueToday: number; completedToday: number; maxStreak: number };
    todayProgress: number;
  };
  widgets: DashboardWidgetId[];
  year: number;
  month: number;
}

const CHART_COLORS = [
  "#10b981", "#3b82f6", "#f59e0b", "#ef4444",
  "#8b5cf6", "#ec4899", "#06b6d4", "#84cc16",
];

export default function DashboardPage() {
  const { t, locale } = useLocale();
  const say = (fa: string, en: string) => (locale === "en" ? en : fa);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [widgets, setWidgets] = useState<DashboardWidgetId[]>([]);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);
  const [savingWidgets, setSavingWidgets] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let version = 0;
    const load = () => {
      const currentVersion = ++version;
      setLoading(true);
      setError(false);
      fetch("/api/dashboard", { signal: controller.signal })
        .then((r) => {
          if (!r.ok) throw new Error("dashboard fetch failed");
          return r.json();
        })
        .then((d) => {
          if (controller.signal.aborted || currentVersion !== version) return;
          setData(d);
          setWidgets(d.widgets ?? []);
        })
        .catch((err) => {
          if (err?.name !== "AbortError") {
            if (currentVersion !== version) return;
            setError(true);
            toast.error(locale === "en" ? "Couldn't load the dashboard" : "خطا در بارگذاری داشبورد");
          }
        })
        .finally(() => { if (!controller.signal.aborted && currentVersion === version) setLoading(false); });
    };
    load();
    const onTx = () => load();
    window.addEventListener("joojo:tx-created", onTx);
    return () => {
      controller.abort();
      window.removeEventListener("joojo:tx-created", onTx);
    };
  }, [reload, locale]);

  const show = (id: DashboardWidgetId) => widgets.includes(id);

  const saveWidgets = async (next: DashboardWidgetId[]) => {
    if (savingWidgets) return;
    setSavingWidgets(true);
    setWidgets(next);
    try {
      const response = await fetch("/api/dashboard", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ widgets: next }),
      });
      if (!response.ok) throw new Error("Save failed");
      setReload((value) => value + 1);
      toast.success(t("common.success"));
    } catch {
      toast.error(t("common.error"));
    } finally {
      setSavingWidgets(false);
    }
  };

  const toggleWidget = async (id: DashboardWidgetId) => {
    const next = widgets.includes(id)
      ? widgets.filter((w) => w !== id)
      : [...widgets, id];
    await saveWidgets(next);
  };

  const moveWidget = async (id: DashboardWidgetId, dir: -1 | 1) => {
    const idx = widgets.indexOf(id);
    if (idx < 0) return;
    const next = [...widgets];
    const swap = idx + dir;
    if (swap < 0 || swap >= next.length) return;
    [next[idx], next[swap]] = [next[swap], next[idx]];
    await saveWidgets(next);
  };

  const chartData =
    data?.expenses.map((e, i) => ({
      name: e.categoryName ?? say("سایر", "Other"),
      value: e.total,
      color: e.color ?? CHART_COLORS[i % CHART_COLORS.length],
    })) ?? [];

  return (
    <>
      <Header title={say("داشبورد", "Dashboard")} />
      <div className="p-4 lg:p-8 space-y-6 motion-stagger">
        {/* Unified Minimal Double-Bezel Hero */}
        <section className="surface-bezel rounded-[1.75rem]">
          <div className="surface-bezel-inner rounded-[1.5rem] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-muted/40 px-3 py-1 text-xs font-medium text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {data ? getJalaliMonthName(data.month, locale) : say("ماه جاری", "Current month")}
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href="/reports"
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground transition-colors duration-150"
                >
                  {say("گزارش‌ها", "Reports")}
                  <ArrowLeft className="size-3.5" />
                </Link>
                <Sheet>
                  <SheetTrigger
                    aria-label={say("تنظیم نما", "Customize view")}
                    title={say("تنظیم نما", "Customize view")}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/70 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted/70 hover:text-foreground transition-colors duration-150 active:scale-[0.97]"
                  >
                    <Settings2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{say("تنظیم نما", "Customize")}</span>
                  </SheetTrigger>
                  <SheetContent side="left">
                    <SheetHeader>
                      <SheetTitle>
                        {locale === "en" ? "Dashboard widgets" : "ویجت‌های داشبورد"}
                      </SheetTitle>
                    </SheetHeader>
                    <div className="space-y-2 mt-6">
                      {(Object.keys(DASHBOARD_WIDGETS) as DashboardWidgetId[]).map(
                        (id) => {
                          const on = widgets.includes(id);
                          return (
                            <div
                              key={id}
                              className="flex items-center gap-2.5 rounded-xl border border-border/70 p-3"
                            >
                              <input
                                disabled={savingWidgets}
                                type="checkbox"
                                checked={on}
                                onChange={() => toggleWidget(id)}
                                className="h-4 w-4 accent-primary"
                              />
                              <span className="text-sm flex-1">
                                {t(DASHBOARD_WIDGETS[id].labelKey as MessageKey)}
                              </span>
                              {on && (
                                <div className="flex gap-1">
                                  <button
                                    type="button"
                                    disabled={savingWidgets}
                                    className="rounded-lg border p-1 hover:bg-muted transition-colors"
                                    onClick={() => moveWidget(id, -1)}
                                    aria-label="up"
                                  >
                                    <ChevronUp className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={savingWidgets}
                                    className="rounded-lg border p-1 hover:bg-muted transition-colors"
                                    onClick={() => moveWidget(id, 1)}
                                    aria-label="down"
                                  >
                                    <ChevronDown className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        }
                      )}
                    </div>
                  </SheetContent>
                </Sheet>
              </div>
            </div>

            {data ? (
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">
                      {say("موجودی کل", "Total balance")}
                    </p>
                    <p className="mt-1.5 text-3xl sm:text-5xl font-bold tracking-tight text-foreground tabular">
                      {formatToman(data.totalBalance)}
                    </p>
                  </div>

                  {show("monthly") && (
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/8 border border-emerald-500/15 px-3 py-1.5 text-xs">
                        <TrendingUp className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-muted-foreground">{say("درآمد", "Income")}:</span>
                        <span className="font-semibold text-emerald-700 dark:text-emerald-300 tabular">
                          {formatToman(data.monthly.income)}
                        </span>
                      </div>
                      <div className="inline-flex items-center gap-2 rounded-full bg-rose-500/8 border border-rose-500/15 px-3 py-1.5 text-xs">
                        <TrendingDown className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                        <span className="text-muted-foreground">{say("هزینه", "Expense")}:</span>
                        <span className="font-semibold text-rose-700 dark:text-rose-300 tabular">
                          {formatToman(data.monthly.expense)}
                        </span>
                      </div>
                      <div className="inline-flex items-center gap-2 rounded-full bg-muted/60 border border-border/60 px-3 py-1.5 text-xs">
                        <span className="text-muted-foreground">{say("تراز ماه", "Net")}:</span>
                        <span
                          className={cn(
                            "font-semibold tabular",
                            data.monthly.balance >= 0
                              ? "text-emerald-700 dark:text-emerald-300"
                              : "text-rose-700 dark:text-rose-300"
                          )}
                        >
                          {formatToman(data.monthly.balance)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    href="/transactions?new=expense"
                    className="group inline-flex items-center gap-2.5 rounded-full bg-primary px-5 py-2.5 text-xs sm:text-sm font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]"
                  >
                    <span>{say("ثبت هزینه", "Add expense")}</span>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-foreground/15 transition-transform duration-200 group-hover:-translate-x-0.5">
                      <ArrowDownRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                  <Link
                    href="/transactions?new=income"
                    className="group inline-flex items-center gap-2.5 rounded-full border border-emerald-500/25 bg-emerald-500/8 px-5 py-2.5 text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/14 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]"
                  >
                    <span>{say("ثبت درآمد", "Add income")}</span>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/15 transition-transform duration-200 group-hover:-translate-x-0.5">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                </div>
              </div>
            ) : loading ? (
              <div className="space-y-4">
                <div className="h-10 w-48 motion-skeleton rounded-xl" />
                <div className="flex gap-2">
                  <div className="h-8 w-28 motion-skeleton rounded-full" />
                  <div className="h-8 w-28 motion-skeleton rounded-full" />
                </div>
              </div>
            ) : null}
          </div>
        </section>

        {error ? (
          <Card className="rounded-3xl"><CardContent className="flex flex-col items-center gap-4 py-12 text-center" role="alert">
            <AlertTriangle className="h-9 w-9 text-amber-500" />
            <h2 className="text-lg font-semibold">{say("داشبورد بارگذاری نشد", "Dashboard didn't load")}</h2>
            <p className="text-sm text-muted-foreground">{say("اتصال به سرور را بررسی کنید و دوباره تلاش کنید.", "Check the connection and try again.")}</p>
            <Button variant="outline" className="rounded-full" onClick={() => setReload((value) => value + 1)}><RefreshCw className="h-4 w-4" /> {say("تلاش دوباره", "Try again")}</Button>
          </CardContent></Card>
        ) : loading ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-7 rounded-3xl overflow-hidden"><CardContent className="h-72 motion-skeleton" /></Card>
            <Card className="lg:col-span-5 rounded-3xl overflow-hidden"><CardContent className="h-72 motion-skeleton" /></Card>
          </div>
        ) : data ? (
          <>
            {widgets.length === 0 && (
              <Card className="rounded-3xl">
                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                  {say("ویجت‌های دلخواهتان را از «تنظیم نما» فعال کنید.", "Turn widgets on from Customize.")}
                </CardContent>
              </Card>
            )}

            {show("forecast") && (
              <Card>
                <CardHeader className="flex flex-row items-center gap-2 pb-2">
                  <LineChart className="h-4 w-4 text-primary" />
                  <CardTitle className="text-base">{say("پیش‌بینی ماهانه", "Month forecast")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-muted-foreground">{say("پیش‌بینی درآمد", "Projected income")}</p>
                      <p className="text-lg font-semibold text-emerald-600">
                        {formatToman(data.forecast.projectedIncome)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {say("میانگین ۳ ماه", "3-month average")}: {formatToman(data.forecast.avgIncome)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{say("پیش‌بینی هزینه", "Projected expenses")}</p>
                      <p className="text-lg font-semibold text-red-600">
                        {formatToman(data.forecast.projectedExpense)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {say("میانگین ۳ ماه", "3-month average")}: {formatToman(data.forecast.avgExpense)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{say("پیش‌بینی مانده", "Projected balance")}</p>
                      <p className={`text-lg font-semibold ${data.forecast.projectedBalance >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                        {formatToman(data.forecast.projectedBalance)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {say(`روز ${data.forecast.daysElapsed} از ${data.forecast.daysInMonth}`, `Day ${data.forecast.daysElapsed} of ${data.forecast.daysInMonth}`)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {show("anomalies") && data.anomalies.length > 0 && (
              <Card className="border-amber-200 dark:border-amber-900">
                <CardHeader className="flex flex-row items-center gap-2 pb-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  <CardTitle className="text-base">{say("هشدار ناهنجاری", "Unusual spending")}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {data.anomalies.map((a, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: a.color }} />
                        <span>{a.categoryName}</span>
                      </div>
                      <Badge variant="secondary" className="text-amber-700 bg-amber-100">
                        {say(`${a.percentAbove}% بیشتر از میانگین`, `${a.percentAbove}% above average`)}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {show("goals") &&
              (data.savingsGoals.length > 0 || data.purchaseGoals.length > 0) && (
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-primary" />
                    <CardTitle className="text-base">{say("اهداف", "Goals")}</CardTitle>
                  </div>
                  <Link href="/goals">
                    <Button variant="ghost" size="sm">{say("مشاهده همه", "See all")}</Button>
                  </Link>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[...data.savingsGoals, ...data.purchaseGoals].map((g) => (
                    <div key={g.id}>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="font-medium">{g.name}</span>
                        <span className="font-semibold tabular-nums" style={{ color: g.color }}>
                          {g.percent}%
                        </span>
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                        <span>{formatToman(g.currentAmount)}</span>
                        <span>{formatToman(g.targetAmount)}</span>
                      </div>
                      <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${g.percent}%`,
                            backgroundColor: g.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {show("life") && data.lifeSummary && (
              <Card className="bg-gradient-to-br from-violet-500/5 to-transparent">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sunrise className="h-4 w-4 text-violet-500" />
                    <CardTitle className="text-base">{say("زندگی امروز", "Today")}</CardTitle>
                  </div>
                  <Link href="/life">
                    <Button variant="ghost" size="sm">{say("مشاهده", "Open")}</Button>
                  </Link>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted-foreground">{say("پیشرفت عادت‌ها", "Habit progress")}</span>
                      <span className="font-semibold">{data.lifeSummary.todayProgress}%</span>
                    </div>
                    <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full bg-primary transition-all"
                        style={{ width: `${data.lifeSummary.todayProgress}%` }}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center text-sm">
                    <div className="rounded-lg border p-3">
                      <p className="text-lg font-semibold">{data.lifeSummary.todos.total}</p>
                      <p className="text-xs text-muted-foreground">{say("کار باز", "Open tasks")}</p>
                    </div>
                    <div className="rounded-lg border p-3">
                      <p className="text-lg font-semibold">
                        {data.lifeSummary.routines.completedToday}/{data.lifeSummary.routines.dueToday}
                      </p>
                      <p className="text-xs text-muted-foreground">{say("عادت امروز", "Habits today")}</p>
                    </div>
                    <div className="rounded-lg border p-3">
                      <p className="text-lg font-semibold">{data.lifeSummary.routines.maxStreak}</p>
                      <p className="text-xs text-muted-foreground">{say("استریک", "Streak")}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {(show("recent") || show("chart")) && (
              <div className="grid gap-6 lg:grid-cols-12">
                {show("recent") && (
                  <Card className={cn("rounded-3xl border-border/70", show("chart") ? "lg:col-span-7" : "lg:col-span-12")}>
                    <CardHeader className="flex flex-row items-center justify-between gap-3 pb-3">
                      <CardTitle className="text-base">{say("آخرین تراکنش‌ها", "Recent transactions")}</CardTitle>
                      <Link href="/transactions" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">{say("مشاهده همه", "See all")} <ArrowLeft className="h-3 w-3" /></Link>
                    </CardHeader>
                    <CardContent>
                      {data.recent.length > 0 ? (
                        <div className="divide-y divide-border/50">
                          {data.recent.map((tx) => (
                            <div key={tx.id} className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1 transition-colors hover:bg-muted/30 -mx-2 px-2 rounded-xl">
                              <div className="flex min-w-0 items-center gap-3">
                                <div
                                  className={cn(
                                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
                                    tx.type === "income"
                                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                      : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                                  )}
                                >
                                  {tx.type === "income" ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate font-medium text-sm text-foreground">{tx.description || tx.categoryName || say("بدون عنوان", "Untitled")}</p>
                                  <p className="truncate text-xs text-muted-foreground">{tx.accountName} · {formatJalaliDate(tx.date)}</p>
                                </div>
                              </div>
                              <p
                                className={cn(
                                  "shrink-0 font-semibold text-sm tabular",
                                  tx.type === "income" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                                )}
                              >
                                {tx.type === "income" ? "+" : "-"}{formatToman(tx.amount)}
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-3 py-10 text-center">
                          <span className="rounded-full bg-primary/8 p-4 text-primary"><Wallet className="h-6 w-6" /></span>
                          <p className="font-medium text-sm">{say("اولین قدم برای مدیریت مالی", "Start with one account")}</p>
                          <p className="text-xs text-muted-foreground">{say("یک حساب بسازید و درآمدها و هزینه‌ها را ثبت کنید.", "Add an account, then record income and expenses.")}</p>
                          <Link href="/accounts" className="text-xs font-semibold text-primary hover:underline">{say("مدیریت حساب‌ها ←", "Go to accounts")}</Link>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {show("chart") && (
                  <Card className={cn("rounded-3xl border-border/70", show("recent") ? "lg:col-span-5" : "lg:col-span-12")}>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">{say("توزیع هزینه‌ها", "Expenses by category")}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ExpenseCategoryChart data={chartData} emptyLabel={say("هنوز هزینه‌ای ثبت نشده", "No expenses yet")} />
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </>
        ) : null}
      </div>
    </>
  );
}
