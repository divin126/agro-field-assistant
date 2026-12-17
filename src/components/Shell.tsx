import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Bell,
  ChevronDown,
  CircleCheck,
  CloudRain,
  Droplets,
  FlaskConical,
  House,
  Leaf,
  MapPin,
  ScanEye,
  Sparkles,
  Sprout,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/utils/cn";
import { FARMS, FARM_IDS, type FarmId, type Tone } from "@/lib/data";
import { useApp } from "@/lib/store";
import type { FarmTab, Route } from "@/lib/utils";
import { Ambient } from "./Ambient";
import { Button, IconBadge, Logo, Sheet, StatusPill } from "./ui";

type NavKey = "home" | "farm" | "advice" | "profile";

const NAV: { key: NavKey; href: string; icon: LucideIcon; labelKey: "navHome" | "navFarm" | "navAdvice" | "navProfile" }[] = [
  { key: "home", href: "#/home", icon: House, labelKey: "navHome" },
  { key: "farm", href: "#/farm?tab=irrigation", icon: Sprout, labelKey: "navFarm" },
  { key: "advice", href: "#/advice", icon: Sparkles, labelKey: "navAdvice" },
  { key: "profile", href: "#/profile", icon: UserRound, labelKey: "navProfile" },
];

const ALERT_ICON: Record<"water" | "lime" | "review", LucideIcon> = {
  water: Droplets,
  lime: FlaskConical,
  review: ScanEye,
};

/* ------------------------------------------------------------------ */
/*  Farm switcher                                                      */
/* ------------------------------------------------------------------ */

export function FarmSwitcher({ className }: { className?: string }) {
  const { t, L, farmId, setFarmId } = useApp();
  return (
    <span className={cn("relative inline-flex w-full sm:w-auto", className)}>
      <MapPin
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3.5 z-10 size-4 -translate-y-1/2 text-mint"
      />
      <select
        aria-label={t("viewingFarm")}
        value={farmId}
        onChange={(event) => setFarmId(event.target.value as FarmId)}
        className="glass-soft lift min-h-[48px] w-full cursor-pointer appearance-none truncate rounded-full py-2 pr-9 pl-10 text-[13.5px] font-bold text-cream outline-none sm:max-w-[280px]"
      >
        {FARM_IDS.map((id) => (
          <option key={id} value={id}>
            {L(FARMS[id].name)}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-cream/55"
      />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Page heading (title, lead, farm switcher)                          */
/* ------------------------------------------------------------------ */

export function PageIntro({
  eyebrow,
  title,
  lead,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl min-w-0">
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h1 className="display mt-2 text-[clamp(2rem,4.6vw,2.95rem)] text-cream">{title}</h1>
        {lead ? <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-cream/70">{lead}</p> : null}
      </div>
      <div className="w-full shrink-0 sm:w-auto">
        <FarmSwitcher />
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*  Farm sub-navigation                                                */
/* ------------------------------------------------------------------ */

export function FarmTabs({ active }: { active: FarmTab }) {
  const { t } = useApp();
  const tabs: { key: FarmTab; icon: LucideIcon; label: string }[] = [
    { key: "irrigation", icon: Droplets, label: t("tabIrrigation") },
    { key: "soil", icon: FlaskConical, label: t("tabSoil") },
    { key: "crop", icon: Leaf, label: t("tabCrop") },
  ];
  return (
    <div
      role="navigation"
      aria-label={t("navFarm")}
      className="glass-soft no-scrollbar flex gap-1 overflow-x-auto rounded-[24px] p-1.5"
    >
      {tabs.map((tab) => {
        const on = active === tab.key;
        return (
          <a
            key={tab.key}
            href={`#/farm?tab=${tab.key}`}
            aria-current={on ? "page" : undefined}
            className={cn(
              "inline-flex min-h-[46px] flex-1 shrink-0 items-center justify-center gap-2 rounded-[18px] px-4 text-[13px] font-bold whitespace-nowrap transition-colors duration-300 sm:px-5",
              on
                ? "bg-mint text-pine shadow-[0_14px_28px_-18px_rgba(169,232,201,.9)]"
                : "text-cream/70 hover:bg-white/[0.06] hover:text-cream"
            )}
          >
            <tab.icon aria-hidden="true" className="size-[17px] shrink-0" strokeWidth={on ? 2.2 : 1.8} />
            <span>{tab.label}</span>
          </a>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Shell                                                              */
/* ------------------------------------------------------------------ */

const toneLabelKey = (tone: Tone): "healthy" | "needsAttention" | "actionRecommended" =>
  tone === "healthy" ? "healthy" : tone === "action" ? "actionRecommended" : "needsAttention";

export function AppShell({ route, children }: { route: Route; children: ReactNode }) {
  const { t, tf, L, lang, setLang, farm, rt, alerts, unreadCount, markAllRead, markAlertRead } = useApp();
  const [alertsOpen, setAlertsOpen] = useState(false);
  const routeKey = `${route.name}|${route.tab ?? ""}`;

  useEffect(() => {
    setAlertsOpen(false);
  }, [routeKey]);

  const activeKey: NavKey =
    route.name === "farm" || route.name === "advice" || route.name === "profile" ? route.name : "home";

  const skipToMain = () => {
    const main = document.getElementById("main");
    main?.focus({ preventScroll: true });
    main?.scrollIntoView({ block: "start" });
  };

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <Ambient />

      <button
        type="button"
        onClick={skipToMain}
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-mint focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-pine"
      >
        {t("skipToContent")}
      </button>

      {/* Desktop rail */}
      <aside
        aria-label={t("appName")}
        className="fixed top-4 bottom-4 left-4 z-40 hidden w-[236px] lg:block"
      >
        <div className="glass-strong flex h-full w-full flex-col rounded-[32px] p-5">
          <a
            href="#/home"
            aria-label={`${t("navHome")} — ${t("appName")}`}
            className="inline-flex min-h-[56px] items-center self-start rounded-2xl"
          >
            <Logo />
          </a>

          <nav className="mt-7 flex flex-1 flex-col gap-1.5" aria-label={t("appName")}>
            {NAV.map((item) => {
              const on = activeKey === item.key;
              return (
                <a
                  key={item.key}
                  href={item.href}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "group flex min-h-[52px] items-center gap-3 rounded-2xl px-3.5 text-[14.5px] font-bold transition-colors duration-300",
                    on ? "bg-white/[0.08] text-cream" : "text-cream/65 hover:bg-white/[0.05] hover:text-cream"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "grid size-9 shrink-0 place-items-center rounded-xl transition-colors duration-300",
                      on ? "bg-mint text-pine" : "bg-white/[0.05] text-cream/70 group-hover:text-mint"
                    )}
                  >
                    <item.icon className="size-[18px]" strokeWidth={on ? 2.1 : 1.8} />
                  </span>
                  <span className="flex-1">{t(item.labelKey)}</span>
                  {on ? <span aria-hidden="true" className="size-1.5 rounded-full bg-mint" /> : null}
                </a>
              );
            })}
          </nav>

          <div className="glass-soft mt-6 rounded-2xl p-4">
            <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] text-mint/80 uppercase">
              <span className="relative flex size-2" aria-hidden="true">
                <span className="pulse-dot absolute inset-0 rounded-full bg-mint" />
                <span className="relative inline-flex size-2 rounded-full bg-mint/80" />
              </span>
              {t("demoData")}
            </p>
            <p className="mt-2 text-[12px] leading-snug text-cream/60">{t("welcomeNote")}</p>
          </div>
        </div>
      </aside>

      <div className="relative z-10 lg:pl-[268px]">
        {/* Sticky top bar */}
        <header className="sticky top-0 z-40">
          {/* Mobile brand row: brand left, then language + alerts */}
          <div className="border-b border-white/[0.06] bg-night/70 backdrop-blur-xl lg:hidden">
            <div className="flex h-[60px] w-full items-center justify-between gap-3 px-4 sm:px-6">
              <a
                href="#/home"
                aria-label={`${t("navHome")} — ${t("appName")}`}
                className="inline-flex min-h-[44px] items-center rounded-2xl"
              >
                <Logo compact />
                <span className="ml-2.5 hidden min-[370px]:flex">
                  <Logo />
                </span>
              </a>
              <div className="flex items-center gap-2">
                <div
                  role="group"
                  aria-label={t("switchLanguage")}
                  className="glass-soft inline-flex items-center gap-0.5 rounded-full p-1"
                >
                  {(["en", "rw"] as const).map((code) => {
                    const on = lang === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          if (!on) setLang(code);
                        }}
                        aria-pressed={on}
                        aria-label={code === "en" ? t("langEn") : t("langRw")}
                        className={cn(
                          "grid size-9 place-items-center rounded-full text-[11.5px] font-extrabold tracking-wide transition-colors duration-300",
                          on ? "bg-mint text-pine" : "text-cream/65 hover:text-cream"
                        )}
                      >
                        {code === "en" ? "EN" : "RW"}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setAlertsOpen(true)}
                  aria-label={unreadCount > 0 ? tf("notifBadge", { n: unreadCount }) : t("notifications")}
                  className="relative grid size-11 shrink-0 place-items-center rounded-full border border-white/12 bg-white/[0.05] text-cream transition hover:bg-white/[0.09] active:scale-95"
                >
                  <Bell aria-hidden="true" className="size-[19px]" />
                  {unreadCount > 0 ? (
                    <span
                      aria-hidden="true"
                      className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1 text-[11px] leading-none font-extrabold text-pine"
                    >
                      {unreadCount}
                    </span>
                  ) : null}
                </button>
              </div>
            </div>
          </div>

          {/* Desktop bar: farm context on the left, controls on the right */}
          <div className="hidden border-b border-white/[0.06] bg-night/70 backdrop-blur-xl lg:block">
            <div className="mx-auto flex h-16 w-full max-w-[1180px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
              <div className="flex min-w-0 items-center gap-2 text-sm text-cream/60">
                <MapPin aria-hidden="true" className="size-4 shrink-0 text-mint" />
                <span className="truncate font-bold text-cream">{L(farm.name)}</span>
                <span aria-hidden="true" className="text-cream/30">
                  ·
                </span>
                <span className="truncate">{t("demoReadingsNote")}</span>
              </div>

              <div className="hidden items-center gap-2.5 lg:flex">
                <div
                  role="group"
                  aria-label={t("switchLanguage")}
                  className="glass-soft inline-flex items-center gap-0.5 rounded-full p-1"
                >
                  {(["en", "rw"] as const).map((code) => {
                    const on = lang === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          if (!on) setLang(code);
                        }}
                        aria-pressed={on}
                        aria-label={code === "en" ? t("langEn") : t("langRw")}
                        className={cn(
                          "grid size-10 place-items-center rounded-full text-[11.5px] font-extrabold tracking-wide transition-colors duration-300",
                          on ? "bg-mint text-pine" : "text-cream/65 hover:text-cream"
                        )}
                      >
                        {code === "en" ? "EN" : "RW"}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setAlertsOpen(true)}
                  aria-label={unreadCount > 0 ? tf("notifBadge", { n: unreadCount }) : t("notifications")}
                  className="relative grid size-11 shrink-0 place-items-center rounded-full border border-white/12 bg-white/[0.05] text-cream transition hover:bg-white/[0.09] active:scale-95"
                >
                  <Bell aria-hidden="true" className="size-[19px]" />
                  {unreadCount > 0 ? (
                    <span
                      aria-hidden="true"
                      className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1 text-[11px] leading-none font-extrabold text-pine"
                    >
                      {unreadCount}
                    </span>
                  ) : null}
                </button>
              </div>
            </div>
          </div>
        </header>

        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1180px] px-4 pt-6 pb-32 outline-none sm:px-6 lg:px-8 lg:pt-8 lg:pb-16"
        >
          {children}
        </main>
      </div>

      {/* Floating mobile navigation */}
      <nav
        aria-label={t("appName")}
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 bg-gradient-to-t from-night via-night/80 to-transparent px-3 pt-10 pb-[max(0.6rem,env(safe-area-inset-bottom))] lg:hidden"
      >
        <div className="glass-strong pointer-events-auto mx-auto flex max-w-md items-stretch gap-1 rounded-[26px] p-1.5">
          {NAV.map((item) => {
            const on = activeKey === item.key;
            return (
              <a
                key={item.key}
                href={item.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 rounded-[20px] px-1.5 text-[11px] leading-none font-bold transition-colors duration-300",
                  on ? "bg-mint text-pine" : "text-cream/65 hover:text-cream"
                )}
              >
                <item.icon aria-hidden="true" className="size-[21px]" strokeWidth={on ? 2.2 : 1.8} />
                <span>{t(item.labelKey)}</span>
              </a>
            );
          })}
        </div>
      </nav>

      {/* Notification / alert centre */}
      <Sheet
        open={alertsOpen}
        onClose={() => setAlertsOpen(false)}
        title={t("notifications")}
        icon={Bell}
        tone={unreadCount > 0 ? "attention" : "healthy"}
        footer={
          unreadCount > 0 && alerts.length > 0 ? (
            <Button variant="secondary" className="w-full sm:w-auto" onClick={markAllRead}>
              <CircleCheck aria-hidden="true" className="size-4" />
              {t("markAllRead")}
            </Button>
          ) : undefined
        }
      >
        {alerts.length === 0 ? (
          <div className="flex flex-col items-center px-2 py-4 text-center">
            <IconBadge tone="healthy" icon={CircleCheck} size="lg" />
            <h3 className="font-display mt-4 text-[1.4rem] leading-tight text-cream">{t("noAlertsTitle")}</h3>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-cream/65">{t("noAlertsBody")}</p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-[12px] font-semibold text-cream/70">
              <CloudRain aria-hidden="true" className="size-4 text-sky" />
              {L(farm.name)} · {t("demoReadingsNote")}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map((alert) => {
              const unread = !rt.readAlerts.includes(alert.id);
              return (
                <a
                  key={alert.id}
                  href={`#/${alert.href}`}
                  onClick={() => {
                    markAlertRead(alert.id);
                    setAlertsOpen(false);
                  }}
                  className={cn(
                    "glass-soft lift group flex flex-col gap-3 rounded-2xl p-4",
                    unread && "border-mint/25 bg-mint/[0.05]"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <IconBadge tone={alert.tone} icon={ALERT_ICON[alert.icon]} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start gap-2">
                        <h3 className="flex-1 text-[14.5px] leading-snug font-bold text-cream">{L(alert.title)}</h3>
                        {unread ? (
                          <>
                            <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-mint" />
                            <span className="sr-only">{t("unread")}</span>
                          </>
                        ) : null}
                      </div>
                      <p className="mt-1 text-[13px] leading-relaxed text-cream/70">{L(alert.body)}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pl-12">
                    <StatusPill tone={alert.tone} label={t(toneLabelKey(alert.tone))} />
                    <span className="inline-flex items-center gap-1 text-[12.5px] font-bold text-mint">
                      {L(alert.action)}
                      <ArrowRight
                        aria-hidden="true"
                        className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                      />
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </Sheet>
    </div>
  );
}
