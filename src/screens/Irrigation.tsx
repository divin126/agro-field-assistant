import { useState } from "react";
import {
  CircleAlert,
  CircleCheck,
  Droplets,
  Info,
  Play,
  Sparkles,
  Square,
  Timer,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import waterArt from "@/assets/opt/water-3d.webp";
import { cn } from "@/utils/cn";
import {
  choiceNote,
  evaluateIrrigation,
  fmtMm,
  fmtMoisture,
  recommendedChoice,
  type Choice,
  type Tone,
} from "@/lib/data";
import { useApp } from "@/lib/store";
import { clamp, forecastDayLabel, mmToClock } from "@/lib/utils";
import { PageIntro, FarmTabs } from "@/components/Shell";
import { TrendChart, WaterFlow, WeatherGlyph } from "@/components/charts";
import { Button, IconBadge, Pill, SectionTitle, StatusPill, Sheet } from "@/components/ui";

const toneLabelKey = (tone: Tone): "healthy" | "needsAttention" | "actionRecommended" =>
  tone === "healthy" ? "healthy" : tone === "action" ? "actionRecommended" : "needsAttention";

const CHOICES: { key: Choice; icon: LucideIcon }[] = [
  { key: "water", icon: Droplets },
  { key: "wait", icon: Timer },
  { key: "skip", icon: CircleCheck },
];

const CHOICE_KEYS: Record<Choice, "choiceWater" | "choiceWait" | "choiceSkip"> = {
  water: "choiceWater",
  wait: "choiceWait",
  skip: "choiceSkip",
};

export default function Irrigation() {
  const { t, tf, L, lang, farm, farmId, todayChoice, chooseIrrigation, pump, pumpRemaining, startPump, stopPump } =
    useApp();
  const [detailsOpen, setDetailsOpen] = useState(false);

  const plan = evaluateIrrigation(farm);
  const rec = recommendedChoice(plan);
  const waterTone: Tone = plan.status === "water-now" ? "action" : plan.status === "wait" ? "attention" : "healthy";
  const note = todayChoice ? choiceNote(farm, plan, todayChoice) : null;
  const activePump = pump && pump.farmId === farmId ? pump : null;
  const pumpActive = activePump !== null;
  const progress = activePump
    ? clamp(((activePump.totalSeconds - pumpRemaining) / activePump.totalSeconds) * 100, 0, 100)
    : 0;

  const [minM, maxM] = farm.targetMoisture;
  const moisture = farm.sensor.moisture;

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageIntro eyebrow={t("demoReadingsNote")} title={t("irrTitle")} lead={t("irrLead")} />
      <FarmTabs active="irrigation" />

      {/* Today's recommendation */}
      <section
        aria-labelledby="plan-title"
        className="rise glass-strong relative overflow-hidden rounded-[30px] p-5 sm:p-7"
        style={{ animationDelay: "40ms" }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -left-20 size-80 rounded-full opacity-80 blur-3xl"
          style={{ background: "radial-gradient(circle at center, rgba(127,224,176,.2), rgba(4,20,14,0) 68%)" }}
        />
        <div className="relative flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className="eyebrow">{t("irrRecEyebrow")}</p>
          <StatusPill tone={waterTone} label={t(toneLabelKey(waterTone))} />
        </div>

        <div className="relative mt-4 grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-9">
          <div className="min-w-0">
            <h2
              id="plan-title"
              className="font-display text-[clamp(1.7rem,3vw,2.25rem)] leading-[1.1] text-cream"
            >
              {L(plan.headline)}
            </h2>
            <p className="mt-3 max-w-xl text-[15.5px] leading-relaxed text-cream/82">{L(plan.summary)}</p>
            <ul className="mt-4 space-y-2">
              {plan.why.map((reason, index) => (
                <li key={index} className="flex gap-2.5 text-[13.5px] leading-relaxed text-cream/65">
                  <span aria-hidden="true" className="mt-[9px] size-1.5 shrink-0 rounded-full bg-mint/80" />
                  <span>{L(reason)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid content-start gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {[
              { label: t("amountLabel"), text: L(plan.amountText) },
              { label: t("timingLabel"), text: L(plan.timing) },
              { label: t("nextCheckLabel"), text: L(plan.nextCheck) },
            ].map((tile) => (
              <div key={tile.label} className="glass-soft rounded-2xl p-4">
                <p className="text-[10.5px] leading-none font-bold tracking-[0.16em] text-cream/50 uppercase">
                  {tile.label}
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-cream/80">{tile.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        {/* Farmer choice */}
        <section
          aria-labelledby="choice-title"
          className="rise glass rounded-[30px] p-5 sm:p-6"
          style={{ animationDelay: "100ms" }}
        >
          <h2 id="choice-title" className="font-display text-[1.4rem] leading-tight text-cream">
            {t("choiceTitle")}
          </h2>

          <div className="mt-4 grid gap-2.5">
            {CHOICES.map(({ key, icon: Icon }) => {
              const selected = todayChoice === key;
              const recommended = rec === key;
              const onMint = selected && recommended;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => chooseIrrigation(farmId, key)}
                  aria-pressed={selected}
                  className={cn(
                    "flex min-h-[64px] w-full items-center gap-3.5 rounded-2xl border px-4 py-3 text-left transition duration-300 active:scale-[.985]",
                    onMint
                      ? "border-mint/60 bg-mint text-pine shadow-[0_18px_36px_-20px_rgba(169,232,201,.9)]"
                      : recommended
                        ? "border-mint/45 bg-mint/10 text-cream hover:bg-mint/[0.16]"
                        : selected
                          ? "border-cream/35 bg-white/[0.10] text-cream"
                          : "border-white/10 bg-white/[0.035] text-cream/80 hover:border-white/20 hover:bg-white/[0.07] hover:text-cream"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-xl border",
                      onMint
                        ? "border-pine/15 bg-pine/10 text-pine"
                        : recommended
                          ? "border-mint/25 bg-mint/12 text-mint"
                          : "border-white/10 bg-white/[0.05] text-cream/70"
                    )}
                  >
                    <Icon className="size-5" strokeWidth={1.9} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] leading-tight font-bold">{t(CHOICE_KEYS[key])}</span>
                    {recommended ? (
                      <span
                        className={cn(
                          "mt-1.5 inline-flex items-center gap-1.5 text-[11.5px] leading-tight font-bold",
                          onMint ? "text-pine/75" : "text-mint"
                        )}
                      >
                        <Sparkles aria-hidden="true" className="size-3.5 shrink-0" />
                        {t("recommendedForFarm")}
                      </span>
                    ) : null}
                  </span>
                  {selected ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "grid size-6 shrink-0 place-items-center rounded-full border",
                        onMint ? "border-pine/20 bg-pine text-mint" : "border-mint/40 bg-mint/15 text-mint"
                      )}
                    >
                      <CircleCheck className="size-4" strokeWidth={2.4} />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {todayChoice && note ? (
            <div className="rise glass-soft mt-4 flex items-start gap-3 rounded-2xl p-4" role="status">
              <IconBadge
                tone={note.tone}
                icon={note.tone === "healthy" ? CircleCheck : note.tone === "action" ? Droplets : CircleAlert}
                size="sm"
              />
              <div className="min-w-0">
                <p className="text-[10.5px] leading-none font-bold tracking-[0.16em] text-cream/50 uppercase">
                  {t("yourChoice")} · {t(CHOICE_KEYS[todayChoice])}
                </p>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-cream/80">{L(note.text)}</p>
                {note.matches ? (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-bold text-mint">
                    <CircleCheck aria-hidden="true" className="size-3.5" />
                    {t("choiceMatches")}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          {todayChoice === "water" || pumpActive ? (
            <div className="glass-soft mt-4 rounded-2xl p-4">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="flex-1 text-[14px] leading-tight font-bold text-cream">{t("pumpTitle")}</h3>
                <Pill tone="attention" icon={TriangleAlert}>
                  {t("pumpBadge")}
                </Pill>
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-cream/65">{t("pumpDisclaimer")}</p>

              {activePump ? (
                <div className="mt-3.5">
                  <p className="inline-flex items-center gap-2 text-[13px] font-bold text-cream">
                    <Timer aria-hidden="true" className="size-4 text-sky" />
                    {tf("pumpRemaining", { time: mmToClock(pumpRemaining) })}
                  </p>
                  <div
                    role="progressbar"
                    aria-label={t("pumpTitle")}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(progress)}
                    className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"
                  >
                    <div
                      className="h-full rounded-full bg-sky transition-[width] duration-300 ease-linear"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="mt-3">
                    <Button variant="secondary" size="sm" onClick={stopPump}>
                      <Square aria-hidden="true" className="size-3.5 fill-current" />
                      {t("pumpStop")}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="mt-3.5">
                  <Button variant="primary" size="md" className="w-full sm:w-auto" onClick={() => startPump(farmId)}>
                    <Play aria-hidden="true" className="size-4 fill-current" />
                    {t("pumpStart")}
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <p className="mt-4 flex items-start gap-2 text-[12px] leading-snug text-cream/45">
              <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
              {t("pumpFirst")}
            </p>
          )}

          <div className="mt-5">
            <Button variant="secondary" size="md" className="w-full sm:w-auto" onClick={() => setDetailsOpen(true)}>
              <Info aria-hidden="true" className="size-4" />
              {t("irrDetails")}
            </Button>
          </div>
        </section>

        {/* Trend + forecast */}
        <div className="space-y-5">
          <section
            aria-labelledby="trend-title"
            className="rise glass rounded-[30px] p-5 sm:p-6"
            style={{ animationDelay: "150ms" }}
          >
            <h2 id="trend-title" className="sr-only">
              {t("irrTrendTitle")}
            </h2>
            <SectionTitle title={t("irrTrendTitle")} hint={t("irrTrendSub")} />
            <div className="mt-2">
              <TrendChart
                values={farm.trend}
                target={farm.targetMoisture}
                ariaLabel={tf("chartAria", { first: farm.trend[0], last: farm.trend[farm.trend.length - 1] })}
                startLabel={t("trendEarlier")}
                endLabel={t("today")}
              />
            </div>
          </section>

          <section
            aria-labelledby="forecast-title"
            className="rise glass rounded-[30px] p-5 sm:p-6"
            style={{ animationDelay: "200ms" }}
          >
            <h2 id="forecast-title" className="sr-only">
              {t("irrForecastTitle")}
            </h2>
            <SectionTitle title={t("irrForecastTitle")} hint={`${t("expectedRain")}: ${fmtMm(farm.rain.mm24)} mm`} />
            <ul className="mt-4 space-y-1.5">
              {farm.forecast.map((day, index) => (
                <li key={index} className="glass-soft flex items-center gap-3 rounded-2xl px-3.5 py-2.5">
                  <WeatherGlyph cond={day.cond} className="size-6 shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] leading-tight font-bold text-cream">
                      {forecastDayLabel(index, lang)}
                    </span>
                    <span className="mt-0.5 block text-[11.5px] leading-tight text-cream/55">
                      {tf("rainChanceShort", { c: day.chance })} · {tf("rainMmShort", { mm: fmtMm(day.mm) })}
                    </span>
                  </span>
                  <span className="num shrink-0 text-right text-[15px] leading-none whitespace-nowrap text-cream">
                    {day.hi}°<span className="text-cream/45"> / {day.lo}°</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Water movement */}
      <section
        aria-labelledby="flow-title"
        className="rise glass overflow-hidden rounded-[30px] p-5 sm:p-7"
        style={{ animationDelay: "250ms" }}
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-xl">
            <div className="flex items-center gap-3">
              <IconBadge tone="info" icon={Droplets} size="md" />
              <h2 id="flow-title" className="font-display text-[1.4rem] leading-tight text-cream">
                {t("flowTitle")}
              </h2>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-cream/60">{t("flowLegend")}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Pill tone="info" icon={Droplets}>
                {tf("flowMoistureNow", { m: fmtMoisture(moisture) })}
              </Pill>
              <Pill tone="neutral" icon={Timer}>
                {tf("flowCropNeed", { mm: plan.amountMm })}
              </Pill>
              <Pill tone={pumpActive ? "attention" : "neutral"} icon={pumpActive ? TriangleAlert : Info}>
                {pumpActive ? t("flowOn") : t("flowOff")}
              </Pill>
            </div>
          </div>
          <img
            src={waterArt}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="hidden h-[96px] w-[128px] shrink-0 rounded-2xl border border-white/10 object-cover lg:block"
          />
        </div>

        <div className="mt-3 sm:mt-4">
          <WaterFlow active={pumpActive} moisturePct={moisture} ariaLabel={`${t("flowTitle")}. ${t("flowLegend")}.`} />
        </div>
      </section>

      {/* Irrigation details sheet */}
      <Sheet
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        title={t("detailsTitle")}
        icon={Info}
        tone="info"
        footer={
          <Button variant="secondary" className="w-full sm:w-auto" onClick={() => setDetailsOpen(false)}>
            {t("close")}
          </Button>
        }
      >
        <dl className="space-y-4">
          {[
            {
              label: t("detailsMoisture"),
              value: `${fmtMoisture(moisture)}% · ${tf("targetRange", { min: minM, max: maxM })}`,
            },
            {
              label: t("detailsRain"),
              value: `${t("chance24")}: ${farm.rain.chance24}% · ${tf("expectedMm", { mm: fmtMm(farm.rain.mm24) })}`,
            },
            { label: t("detailsCrop"), value: `${L(farm.crop)} · ${L(farm.stage)}` },
            { label: t("detailsAmount"), value: L(plan.amountText) },
            { label: t("detailsTiming"), value: L(plan.timing) },
            { label: t("detailsMethod"), value: t("detailsMethodBody") },
          ].map((row) => (
            <div key={row.label} className="border-b border-white/8 pb-4 last:border-b-0 last:pb-0">
              <dt className="text-[10.5px] leading-none font-bold tracking-[0.16em] text-cream/50 uppercase">
                {row.label}
              </dt>
              <dd className="mt-2 leading-relaxed text-cream/82">{row.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 flex items-start gap-2 rounded-2xl border border-amber/20 bg-amber/[0.06] p-3.5 text-[12.5px] leading-relaxed text-cream/70">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber" />
          <span>{t("detailsDisclaimer")}</span>
        </p>
      </Sheet>
    </div>
  );
}
