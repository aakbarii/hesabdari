"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { AppLogo } from "@/components/layout/app-logo";
import { getNavIcon } from "@/components/layout/nav-icons";
import { AUTH_ENABLED } from "@/lib/app-config";
import { useAppearance } from "@/components/appearance-provider";
import { useLocale } from "@/components/locale-provider";
import type { MessageKey } from "@/lib/i18n";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { navGroups } = useAppearance();
  const { t, locale } = useLocale();
  const en = locale === "en";
  const [userName, setUserName] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        setUserName(d.user?.name ?? "");
        setIsAdmin(Boolean(d.user?.isAdmin));
      })
      .catch(() => {});
  }, []);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  const initials = userName.trim().slice(0, 1) || (en ? "U" : "ح");

  return (
    <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:start-0 border-e border-sidebar-border bg-sidebar">
      <div className="flex h-16 items-center justify-between px-5 border-b border-sidebar-border">
        <AppLogo size="md" subtitle={en ? "Personal Ledger" : "دفتر مالی شخصی"} />
      </div>

      <nav aria-label={en ? "Main menu" : "منوی اصلی"} className="flex-1 space-y-4 overflow-y-auto px-3.5 py-6">
        {navGroups.map((group) => (
          <div key={group.titleKey} className="space-y-1">
            {navGroups.length > 3 && group.titleKey !== "nav.group.overview" && (
              <p className="px-3 pb-1 text-[11px] font-medium text-muted-foreground/60 tracking-wide select-none">
                {t(group.titleKey as MessageKey)}
              </p>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = getNavIcon(item.icon);
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-200 active:scale-[0.98]",
                      isActive
                        ? "bg-card text-foreground font-semibold border border-border/70 shadow-[0_1px_2px_oklch(0.18_0.02_250/0.04)]"
                        : "text-muted-foreground font-medium hover:bg-muted/50 hover:text-foreground border border-transparent"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0 transition-colors",
                        isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                      )}
                    />
                    <span className="truncate">{t(item.labelKey as MessageKey)}</span>
                    {isActive && <span className="ms-auto h-1.5 w-1.5 rounded-full bg-primary" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-sidebar-border space-y-1.5">
        {userName && (
          <div className="flex items-center gap-2.5 rounded-xl bg-muted/50 px-2.5 py-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-semibold">
              {initials}
            </span>
            <span className="truncate text-xs font-medium text-foreground">{userName}</span>
          </div>
        )}
        {isAdmin && (
          <Link
            href="/sanjabadmin"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground transition-colors"
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            {en ? "Admin" : "پنل مدیریت"}
          </Link>
        )}
        {AUTH_ENABLED && (
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2.5 rounded-xl px-3 text-xs font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            onClick={logout}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {en ? "Log out" : "خروج از حساب"}
          </Button>
        )}
      </div>
    </aside>
  );
}
