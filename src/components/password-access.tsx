"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ArrowUpLeft, ShieldCheck } from "lucide-react";
import { AppLogo } from "@/components/layout/app-logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocale } from "@/components/locale-provider";

export function PasswordAccess({ register = false, returnPath = "/" }: { register?: boolean; returnPath?: string }) {
  const router = useRouter();
  const { locale } = useLocale();
  const en = locale === "en";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const action = register ? "register" : "login";
  const heading = register ? (en ? "Create an account" : "ساخت حساب") : (en ? "Sign in" : "ورود به حسابداری");
  const subtitle = register
    ? en
      ? "Set up your private personal ledger in seconds."
      : "دفتر مالی شخصی خودت را در چند ثانیه بساز."
    : en
      ? "Welcome back. Enter your credentials to open your ledger."
      : "خوش آمدی. برای ورود به دفتر مالی، اطلاعاتت را وارد کن.";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = form.get("email");
    const password = String(form.get("password") ?? "");
    if (Array.from(password).length < 12 || new TextEncoder().encode(password).length > 72) {
      setError(en ? "Use at least 12 characters and at most 72 bytes." : "رمز باید حداقل ۱۲ نویسه و حداکثر ۷۲ بایت باشد.");
      return;
    }
    if (register && password !== form.get("confirmPassword")) {
      setError(en ? "The passwords do not match." : "رمز و تکرارش یکسان نیستند.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/auth/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(register ? { name: form.get("name"), email, password, locale } : { email, password }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(
          en
            ? response.status === 401
              ? "Incorrect email or password."
              : "Could not continue. Check your details and try again."
            : data?.error || "ایمیل یا رمز عبور نادرست است."
        );
        return;
      }
      router.replace(returnPath);
      router.refresh();
    } catch {
      setError(en ? "Could not connect. Try again." : "اتصال برقرار نشد. دوباره تلاش کن.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative grid min-h-dvh bg-background lg:grid-cols-[1.05fr_0.95fr]">
      <div className="absolute top-4 end-4 z-20">
        <ThemeToggle />
      </div>

      {/* Form column */}
      <div className="flex flex-col items-center justify-center p-4 sm:p-8 lg:p-12">
        <div className="w-full max-w-[400px] space-y-6">
          <div className="flex items-center justify-between">
            <AppLogo size="md" clickable={false} subtitle={en ? "Personal Ledger" : "مدیریت مالی شخصی"} />
          </div>

          <div className="surface-bezel">
            <section className="surface-bezel-inner space-y-6 p-6 sm:p-7">
              <div className="space-y-1.5">
                <h1 className="text-xl font-bold tracking-tight text-foreground">{heading}</h1>
                <p className="text-xs leading-relaxed text-muted-foreground">{subtitle}</p>
              </div>

              <form className="space-y-4" onSubmit={submit}>
                {register && (
                  <label className="block space-y-1.5 text-xs font-medium text-foreground">
                    <span>{en ? "Name" : "نام"}</span>
                    <Input
                      name="name"
                      autoComplete="name"
                      required
                      minLength={2}
                      maxLength={120}
                      disabled={busy}
                      placeholder={en ? "Your name" : "نام و نام خانوادگی"}
                      className="h-11 rounded-xl bg-muted/35"
                    />
                  </label>
                )}

                <label className="block space-y-1.5 text-xs font-medium text-foreground">
                  <span>{en ? "Email" : "ایمیل"}</span>
                  <Input
                    type="email"
                    name="email"
                    autoComplete="username"
                    dir="ltr"
                    required
                    maxLength={254}
                    disabled={busy}
                    placeholder="name@example.com"
                    className="h-11 rounded-xl bg-muted/35 text-left"
                  />
                </label>

                <label className="block space-y-1.5 text-xs font-medium text-foreground">
                  <span>{en ? "Password" : "رمز عبور"}</span>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      autoComplete={register ? "new-password" : "current-password"}
                      required
                      minLength={12}
                      maxLength={72}
                      disabled={busy}
                      dir="ltr"
                      placeholder="••••••••••••"
                      className="h-11 rounded-xl bg-muted/35 pe-10 text-left"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? (en ? "Hide password" : "پنهان کردن رمز") : en ? "Show password" : "نمایش رمز"}
                      className="absolute inset-y-0 end-0 flex items-center px-3 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </label>

                {register && (
                  <label className="block space-y-1.5 text-xs font-medium text-foreground">
                    <span>{en ? "Confirm password" : "تکرار رمز عبور"}</span>
                    <Input
                      type={showPassword ? "text" : "password"}
                      name="confirmPassword"
                      autoComplete="new-password"
                      required
                      maxLength={72}
                      disabled={busy}
                      dir="ltr"
                      placeholder="••••••••••••"
                      className="h-11 rounded-xl bg-muted/35 text-left"
                    />
                  </label>
                )}

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-destructive/25 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
                  >
                    {error}
                  </div>
                )}

                <Button type="submit" className="h-11 w-full rounded-xl font-semibold" disabled={busy}>
                  {busy ? (en ? "Please wait…" : "کمی صبر کن…") : heading}
                </Button>
              </form>

              <div className="flex items-center justify-between border-t border-border/70 pt-4 text-xs">
                <span className="text-muted-foreground">
                  {register
                    ? en
                      ? "Already have an account?"
                      : "قبلاً حساب ساخته‌ای؟"
                    : en
                      ? "New to Hesabdari?"
                      : "هنوز حساب نداری؟"}
                </span>
                <Link
                  className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                  href={`/${register ? "login" : "register"}?from=${encodeURIComponent(returnPath)}`}
                >
                  {register ? (en ? "Sign in" : "ورود") : en ? "Create account" : "ساخت حساب"}
                  <ArrowUpLeft className="h-3.5 w-3.5" />
                </Link>
              </div>
            </section>
          </div>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            {en ? "Encrypted session · Private personal ledger" : "نشست رمزنگاری‌شده · دفتر مالی خصوصی"}
          </p>
        </div>
      </div>

      {/* Architectural editorial panel (desktop) */}
      <aside className="hidden lg:flex flex-col justify-between overflow-hidden border-s border-border/60 bg-slate-950 p-12 text-slate-50 relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #f8fafc 1px, transparent 1px), linear-gradient(to bottom, #f8fafc 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="relative z-10 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-slate-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {en ? "Minimal Finance Workspace" : "فضای مالی مینیمال"}
          </span>
          <span className="text-xs font-medium text-slate-400 tabular">hesabdari.aminakbari.ir</span>
        </div>

        <div className="relative z-10 max-w-md space-y-8">
          <div className="space-y-4">
            <h2 className="text-3xl font-bold leading-snug tracking-tight text-white">
              {en
                ? "Financial clarity, without the noise."
                : "شفافیت مالی، بدون شلوغی و پیچیدگی."}
            </h2>
            <p className="text-sm leading-7 text-slate-400">
              {en
                ? "Track accounts, monthly cash flow, budgets, and goals in one quiet, precision-crafted Persian ledger."
                : "همهٔ حساب‌ها، جریان نقدینگی ماهانه، بودجه‌ها و اهداف مالی در یک دفتر دقیق، آرام و مینیمال."}
            </p>
          </div>

          {/* Illustrative Double-Bezel Ledger Preview */}
          <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-1.5">
            <div className="rounded-2xl border border-white/10 bg-slate-900/90 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">{en ? "Monthly Balance" : "تراز ماه جاری"}</span>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 tabular">
                  +۲۴٪ {en ? "saved" : "پس‌انداز"}
                </span>
              </div>
              <p className="text-2xl font-bold tracking-tight text-white tabular">
                {en ? "48,250,000 Toman" : "۴۸,۲۵۰,۰۰۰ تومان"}
              </p>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-xs">
                <div>
                  <span className="block text-[11px] text-slate-400">{en ? "Income" : "درآمد"}</span>
                  <span className="mt-0.5 block font-semibold text-emerald-400 tabular">۶۳,۵۰۰,۰۰۰</span>
                </div>
                <div>
                  <span className="block text-[11px] text-slate-400">{en ? "Expenses" : "هزینه"}</span>
                  <span className="mt-0.5 block font-semibold text-rose-400 tabular">۱۵,۲۵۰,۰۰۰</span>
                </div>
                <div>
                  <span className="block text-[11px] text-slate-400">{en ? "Accounts" : "حساب‌ها"}</span>
                  <span className="mt-0.5 block font-semibold text-slate-200 tabular">۴ {en ? "active" : "فعال"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-slate-400">
          <span>{en ? "Jalali & Gregorian ready" : "تقویم شمسی و میلادی"}</span>
          <span>{en ? "Toman · Rial" : "تومان · ریال"}</span>
        </div>
      </aside>
    </div>
  );
}
