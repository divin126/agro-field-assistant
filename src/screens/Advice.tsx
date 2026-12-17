import { useMemo, useState } from "react";
import {
  ArrowRight,
  CircleCheck,
  Droplets,
  FlaskConical,
  ScanEye,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/utils/cn";
import type { ActivityItem, Tone } from "@/lib/data";
import { useApp } from "@/lib/store";
import { sameDay, shortDate, stamp } from "@/lib/utils";
import { PageIntro } from "@/components/Shell";
import { Button, IconBadge, StatusPill } from "@/components/ui";

type FilterKey = "all" | "advice" | "irrigation" | "soil" | "crop";
type CategoryKey = Exclude<FilterKey, "all">;

const FILTERS: { key: FilterKey; labelKey: "filterAll" | "filterAdvice" | "filterIrrigation" | "filterSoil" | "filterCrop" }[] = [
  { key: "all", labelKey: "filterAll" },
  { key: "advice", labelKey: "filterAdvice" },
  { key: "irrigation", labelKey: "filterIrrigation" },
  { key: "soil", labelKey: "filterSoil" },
  { key: "crop", labelKey: "filterCrop" },
];

/** One item belongs to exactly one filter: advice (to-dos), decisions, soil records or crop reports. */
const categoryOf = (item: ActivityItem): CategoryKey =>
  item.type === "recommendation"
    ? "advice"
    : item.type === "decision"
      ? "irrigation"
      : item.kind === "soil"
        ? "soil"
        : "crop";

const CATEGORY_ICON: Record<CategoryKey, LucideIcon> = {
  advice: Sparkles,
  irrigation: Droplets,
  soil: FlaskConical,
  crop: ScanEye,
};

const ALERT_ICON: Record<string, LucideIcon> = { water: Droplets, lime: FlaskConical, review: ScanEye };

const toneLabelKey = (tone: Tone): "healthy" | "needsAttention" | "actionRecommended" =>
  tone === "healthy" ? "healthy" : tone === "action" ? "actionRecommended" : "needsAttention";

export default function Advice() {
  const { t, L, lang, farmId, rt, alerts, toggleDone, markAlertRead } = useApp();
  const [filter, setFilter] = useState<FilterKey>("all");

  const now = Date.now();

  const items = useMemo(() => [...rt.activity].sort((a, b) => b.ts - a.ts), [rt.activity]);

  const counts: Record<FilterKey, number> = { all: items.length, advice: 0, irrigation: 0, soil: 0, crop: 0 };
  for (const item of items) counts[categoryOf(item)]++;

  const filtered = filter === "all" ? items : items.filter((item) => categoryOf(item) === filter);

  const groups: { key: string; label: string; items: ActivityItem[] }[] = [];
  for (const item of filtered) {
    const key = sameDay(item.ts, now)
      ? "today"
      : sameDay(item.ts, now - 86400000)
        ? "yesterday"
        : `day-${new Date(item.ts).toDateString()}`;
    const label =
      key === "today" ? t("today") : key === "yesterday" ? t("yesterday") : shortDate(item.ts, lang);
    let group = groups.find((entry) => entry.key === key);
    if (!group) {
      group = { key, label, items: [] };
      groups.push(group);
    }
    group.items.push(item);
  }

  const toneFor = (item: ActivityItem): Tone =>
    item.type === "recommendation" ? (item.done ? "healthy" : "info") : item.tone ?? "info";

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageIntro eyebrow={`${t("navAdvice")} · ${t("demoData")}`} title={t("adviceTitle")} lead={t("adviceLead")} />

      {/* Alerts that need action */}
      <section
        aria-labelledby="needs-you-title"
        className="rise glass rounded-[30px] p-5 sm:p-6"
        style={{ animationDelay: "40ms" }}
      >
        <div className="flex items-center gap-3">
          <IconBadge tone={alerts.length > 0 ? "attention" : "healthy"} icon={alerts.length > 0 ? Sparkles : CircleCheck} size="sm" />
          <h2 id="needs-you-title" className="font-display flex-1 text-[1.35rem] leading-tight text-cream">
            {t("needsYou")}
          </h2>
        </div>

        {alerts.length === 0 ? (
          <p className="mt-3 text-[13.5px] leading-relaxed text-cream/65">{t("noAlertsTitle")}</p>
        ) : (
          <div className="mt-4 grid gap-2.5 lg:grid-cols-3">
            {alerts.map((alert) => (
              <a
                key={alert.id}
                href={`#/${alert.href}`}
                onClick={() => markAlertRead(alert.id)}
                className="glass-soft lift group flex flex-col gap-3 rounded-2xl p-4"
              >
                <div className="flex items-start gap-3">
                  <IconBadge tone={alert.tone} icon={ALERT_ICON[alert.icon] ?? Sparkles} size="sm" />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[14px] leading-snug font-bold text-cream">{L(alert.title)}</h3>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-cream/65">{L(alert.body)}</p>
                  </div>
                </div>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                  <StatusPill tone={alert.tone} label={t(toneLabelKey(alert.tone))} />
                  <span className="inline-flex items-center gap-1 text-[12px] font-bold text-mint">
                    {L(alert.action)}
                    <ArrowRight aria-hidden="true" className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </a>
            ))}
          </div>
        )}
      </section>

      {/* Filter chips */}
      <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-full border border-white/8 bg-white/[0.03] p-1" role="group" aria-label={t("activityTitle")}>
        {FILTERS.map((entry) => {
          const on = filter === entry.key;
          return (
            <button
              key={entry.key}
              type="button"
              aria-pressed={on}
              onClick={() => setFilter(entry.key)}
              className={cn(
                "inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-full px-4 text-[13px] font-bold whitespace-nowrap transition-colors duration-300",
                on ? "bg-mint text-pine" : "text-cream/70 hover:bg-white/[0.06] hover:text-cream"
              )}
            >
              {t(entry.labelKey)}
              <span
                className={cn(
                  "num text-[12.5px] tabular-nums",
                  on ? "text-pine/70" : "text-cream/40"
                )}
              >
                {counts[entry.key]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Timeline */}
      <div className="space-y-6">
        {filtered.length === 0 ? (
          <div className="glass flex flex-col items-start rounded-[30px] p-6 sm:p-7">
            <IconBadge tone="neutral" icon={Sparkles} size="md" />
            <p className="mt-4 text-[14px] leading-relaxed text-cream/70">
              {items.length === 0 ? t("emptyActivity") : t("emptyFilter")}
            </p>
            {items.length > 0 && filter !== "all" ? (
              <Button variant="secondary" size="sm" className="mt-4" onClick={() => setFilter("all")}>
                {t("filterAll")}
              </Button>
            ) : null}
          </div>
        ) : (
          groups.map((group, groupIndex) => (
            <section
              key={group.key}
              aria-label={group.label}
              className="rise"
              style={{ animationDelay: `${70 + groupIndex * 50}ms` }}
            >
              <h3 className="flex items-center gap-3 text-[11.5px] leading-none font-bold tracking-[0.16em] text-cream/45 uppercase">
                {group.label}
                <span aria-hidden="true" className="hairline flex-1" />
              </h3>

              <ul className="mt-3 space-y-2.5">
                {group.items.map((item) => {
                  const category = categoryOf(item);
                  const tone = toneFor(item);
                  const Icon = CATEGORY_ICON[category];
                  const isRecommendation = item.type === "recommendation";
                  return (
                    <li key={item.id} className="glass-soft rounded-[22px] p-4 sm:p-5">
                      <div className="flex items-start gap-3.5">
                        <IconBadge tone={tone} icon={Icon} size="sm" />
                        <div className="min-w-0 flex-1">
                          <h4 className="text-[14.5px] leading-snug font-bold text-cream">{L(item.title)}</h4>
                          {item.body ? (
                            <p className="mt-1.5 text-[13px] leading-relaxed text-cream/68">{L(item.body)}</p>
                          ) : null}

                          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2">
                            <span className="text-[11.5px] font-medium text-cream/45">
                              {stamp(item.ts, lang)}
                              {item.type === "report" && item.confidence != null
                                ? ` · ${t("confidenceLabel")}: ${item.confidence}%`
                                : ""}
                            </span>
                            {item.type !== "recommendation" && item.status ? (
                              <StatusPill tone={item.tone ?? "neutral"} label={L(item.status)} />
                            ) : null}
                            {isRecommendation ? (
                              <button
                                type="button"
                                aria-pressed={item.done === true}
                                onClick={() => toggleDone(farmId, item.id)}
                                className={cn(
                                  "inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 text-[12.5px] font-bold transition duration-300 active:scale-[.97]",
                                  item.done
                                    ? "border-mint/40 bg-mint/12 text-mint hover:bg-mint/[0.18]"
                                    : "border-white/15 bg-white/[0.05] text-cream/80 hover:border-mint/35 hover:text-cream"
                                )}
                              >
                                <CircleCheck aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.2} />
                                {item.done ? t("donePill") : t("markAsDone")}
                              </button>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </div>

    </div>
  );
}
