import type { ReactNode } from "react";
import {
  ArrowRight,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  CloudRain,
  Droplets,
  FlaskConical,
  ScanEye,
  Sparkles,
  Sprout,
  Square,
  Thermometer,
  TriangleAlert,
  UserRound,
  Volume2,
  Waves,
  type LucideIcon,
} from "lucide-react";
import farmOverview from "@/assets/opt/farm-overview.webp";
import { cn } from "@/utils/cn";
import { STR, type StrKey } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import {
  assessSoil,
  evaluateIrrigation,
  fmtArea,
  fmtMm,
  fmtMoisture,
  fmtPh,
  getFarmHealth,
  getHomeAdvice,
  nextRain,
  type Tone,
} from "@/lib/data";
import { useSpeech } from "@/lib/speech";
import { longDate } from "@/lib/utils";
import { HealthRing, MoistureMeter, WeatherGlyph } from "@/components/charts";
import { FarmSwitcher } from "@/components/Shell";
import { IconBadge, Pill, StatusPill, buttonClass, glassClass, toneText } from "@/components/ui";

const toneLabelKey = (tone: Tone): "healthy" | "needsAttention" | "actionRecommended" =>
  tone === "healthy" ? "healthy" : tone === "action" ? "actionRecommended" : "needsAttention";

function MetricCard({
  href,
  icon,
  iconTone,
  label,
  value,
  unit,
  className,
  children,
}: {
  href: string;
  icon: LucideIcon;
  iconTone: Tone;
  label: string;
  value: string;
  unit?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className={cn(glassClass(), "lift group flex min-h-[164px] flex-col rounded-[26px] p-4 sm:p-5", className)}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="pt-1 text-[10.5px] leading-tight font-bold tracking-[0.16em] text-cream/55 uppercase">
          {label}
        </span>
        <IconBadge tone={iconTone} icon={icon} size="sm" />
      </div>
      <div className="mt-4 flex-1">
        <p className="flex items-baseline gap-1">
          <span className="num text-[2.1rem] text-cream sm:text-[2.35rem]">{value}</span>
          {unit ? <span className="num text-[1.05rem] text-cream/55">{unit}</span> : null}
        </p>
        <div className="mt-2.5 space-y-2 text-[12px] leading-snug text-cream/65">{children}</div>
      </div>
    </a>
  );
}

export default function Home() {
  const { t, tf, L, lang, farm, rt, alerts, markAlertRead, notify } = useApp();

  const now = Date.now();
  const hour = new Date(now).getHours();
  const greeting = hour < 12 ? t("greetingMorning") : hour < 17 ? t("greetingAfternoon") : t("greetingEvening");
  const today = farm.forecast[0];

  const plan = evaluateIrrigation(farm);
  const soil = assessSoil(farm, rt.limeApplied);
  const health = getFarmHealth(farm, rt);
  const hasLimeAlert = alerts.some((alert) => alert.id === "lime");
  const advice = getHomeAdvice(farm, hasLimeAlert);
  const waterTone: Tone = plan.status === "water-now" ? "action" : plan.status === "wait" ? "attention" : "healthy";

  const moisture = farm.sensor.moisture;
  const [minM, maxM] = farm.targetMoisture;
  const belowMin = moisture < minM;
  const aboveMax = moisture > maxM;
  const moistureChipLabel = belowMin ? t("sensorStatusLow") : aboveMax ? t("aboveRange") : t("sensorStatusGood");
  const moistureChipTone: Tone = belowMin ? waterTone : aboveMax ? "attention" : "healthy";

  const rain = nextRain(farm);
  const nextRainText =
    rain === null
      ? t("nextRainNone")
      : rain.dayOffset === 0
        ? t("nextRainToday")
        : rain.dayOffset === 1
          ? t("nextRainTomorrow")
          : tf("nextRainDays", { n: rain.dayOffset });

  const speech = useSpeech();
  const speaking = speech.speakingId === "home-advice";
  const adviceText = [L(advice.primary), advice.extra ? ` ${L(advice.extra)}` : ""].join("");

  const onListen = () => {
    const outcome = speech.toggle("home-advice", adviceText, lang);
    if (outcome === "unsupported") notify(STR.listenUnavailable, { buzz: false });
    else if (outcome === "no-voice") notify(STR.listenUnavailableRw, { buzz: false });
  };

  const alertIcon: Record<string, LucideIcon> = { water: Droplets, lime: FlaskConical, review: ScanEye };
  const weatherKey: StrKey = today.cond === "rain" ? "homeWeatherRain" : "homeWeatherPartly";

  return (
    <div className="space-y-6 sm:space-y-7">
      {/* Greeting */}
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="eyebrow">{longDate(now, lang)}</p>
          <h1 className="display mt-3 text-[clamp(2.05rem,5vw,3.2rem)] text-cream">{greeting}</h1>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[13.5px] text-cream/70">
            <span className="inline-flex items-center gap-2">
              <UserRound aria-hidden="true" className="size-4 text-mint" />
              <span className="font-bold text-cream/85">{t("demoFarmerName")}</span>
            </span>
            <span aria-hidden="true" className="hidden text-cream/25 sm:inline">
              ·
            </span>
            <span className="inline-flex items-center gap-2">
              <WeatherGlyph cond={today.cond} className="size-4" />
              {t(weatherKey)} · {farm.sensor.tempC}°C
            </span>
          </p>
        </div>
        <div className="w-full shrink-0 sm:w-auto">
          <FarmSwitcher />
        </div>
      </header>

      {/* Farm overview */}
      <section
        aria-labelledby="farm-health-title"
        className="rise glass-strong relative overflow-hidden rounded-[34px]"
        style={{ animationDelay: "70ms" }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -left-24 size-[420px] rounded-full opacity-80 blur-3xl"
          style={{ background: "radial-gradient(circle at center, rgba(127,224,176,.22), rgba(4,20,14,0) 68%)" }}
        />
        <div className="relative grid gap-7 p-5 sm:p-8 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-center lg:gap-8 lg:p-10">
          <div className="min-w-0 p-1 sm:p-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h2 id="farm-health-title" className="eyebrow">
                {t("farmHealth")}
              </h2>
              <Pill
                tone={health.status}
                icon={
                  health.status === "healthy" ? CircleCheck : health.status === "attention" ? TriangleAlert : CircleAlert
                }
              >
                {L(health.label)}
              </Pill>
            </div>

            <div className="mt-5 flex items-start gap-4 sm:gap-5">
              <HealthRing
                score={health.score}
                status={health.status}
                ariaLabel={`${t("farmHealth")}: ${health.score}/100 — ${L(health.label)}`}
              />
              <div className="min-w-0 pt-1">
                <p className="font-display text-[1.28rem] leading-snug text-cream sm:text-[1.45rem]">
                  {L(health.message)}
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-cream/60">
                  {health.actionCount === 0
                    ? t("careNone")
                    : health.actionCount === 1
                      ? t("careActionsOne")
                      : tf("careActions", { n: health.actionCount })}
                </p>
              </div>
            </div>

            <p className="mt-6 flex items-start gap-2.5 text-[13.5px] leading-snug font-semibold text-cream/80">
              <Sprout aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-mint" />
              <span>{tf("heroFacts", { crop: L(farm.crop), area: fmtArea(farm.areaHa), sector: L(farm.sector) })}</span>
            </p>
            <p className="mt-2.5 max-w-sm text-[11.5px] leading-snug text-cream/45">{t("heroHealthNote")}</p>
          </div>

          <div className="relative">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 art-glow" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-8 rounded-full opacity-70 blur-3xl"
              style={{ background: "radial-gradient(circle at 60% 45%, rgba(127,224,176,.26), rgba(4,20,14,0) 68%)" }}
            />
            <img
              src={farmOverview}
              alt={t("heroAltFarm")}
              draggable={false}
              className="art-soft relative mx-auto aspect-[5/4] w-full max-w-[560px] object-cover object-center"
            />

            <a
              href="#/farm?tab=soil"
              className="glass-strong lift floaty absolute top-4 right-1 z-10 flex max-w-[190px] items-center gap-2.5 rounded-2xl px-3 py-2.5 sm:top-6 sm:right-2"
              style={{ animationDelay: "1.2s" }}
            >
              <IconBadge tone={soil.phTone} icon={FlaskConical} size="sm" />
              <span className="min-w-0 leading-tight">
                <span className="block text-[10px] font-bold tracking-[0.12em] text-cream/55 uppercase">
                  {t("sensorChipPh")}
                </span>
                <span className="mt-0.5 block text-[12.5px] font-bold text-cream">
                  <span className="num text-[1.15rem]">{fmtPh(farm.sensor.ph)}</span>{" "}
                  <span className={toneText[soil.phTone]}>{L(soil.phCondition)}</span>
                </span>
              </span>
            </a>

            <a
              href="#/farm?tab=irrigation"
              className="glass-strong lift floaty absolute bottom-7 left-1 z-10 flex max-w-[200px] items-center gap-2.5 rounded-2xl px-3 py-2.5 sm:bottom-10 sm:left-2"
              style={{ animationDelay: "0.3s" }}
            >
              <IconBadge tone={moistureChipTone} icon={Droplets} size="sm" />
              <span className="min-w-0 leading-tight">
                <span className="block text-[10px] font-bold tracking-[0.12em] text-cream/55 uppercase">
                  {t("sensorChipMoisture")}
                </span>
                <span className="mt-0.5 block text-[12.5px] font-bold text-cream">
                  <span className="num text-[1.15rem]">{fmtMoisture(moisture)}%</span>{" "}
                  <span className={toneText[moistureChipTone]}>{moistureChipLabel}</span>
                </span>
              </span>
            </a>

            <p className="relative mt-2 text-center text-[11.5px] leading-snug text-cream/45">
              {tf("lastSync", { n: farm.sensor.lastSyncMin })} · {tf("demoDevice", { id: farm.sensor.deviceId })}
            </p>
          </div>
        </div>
      </section>

      {/* Key readings */}
      <section aria-labelledby="readings-title" className="rise space-y-4" style={{ animationDelay: "140ms" }}>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <h2 id="readings-title" className="display text-[1.4rem] text-cream">
            {t("keyReadings")}
          </h2>
          <span className="inline-flex items-center gap-2 text-[11.5px] font-semibold text-cream/50">
            <span aria-hidden="true" className="pulse-dot size-1.5 rounded-full bg-mint/80" />
            {t("demoReadingsNote")}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-5">
          <MetricCard
            href="#/farm?tab=irrigation"
            icon={Droplets}
            iconTone={moistureChipTone}
            label={t("metricMoisture")}
            value={fmtMoisture(moisture)}
            unit="%"
            className="col-span-2 md:col-span-2 xl:col-span-1"
          >
            <MoistureMeter value={moisture} min={minM} max={maxM} tone={waterTone} />
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
              <StatusPill tone={waterTone} label={t(toneLabelKey(waterTone))} />
              <span className="text-[12px] text-cream/55">{tf("targetRange", { min: minM, max: maxM })}</span>
            </div>
          </MetricCard>

          <MetricCard href="#/farm?tab=soil" icon={FlaskConical} iconTone={soil.healthTone} label={t("metricPh")} value={fmtPh(farm.sensor.ph)}>
            <StatusPill tone={soil.healthTone} label={L(soil.healthLabel)} />
            <p className="text-[12px] text-cream/55">{L(soil.phCondition)}</p>
          </MetricCard>

          <MetricCard href="#/farm?tab=irrigation" icon={Thermometer} iconTone="neutral" label={t("metricTemp")} value={String(farm.sensor.tempC)} unit="°C">
            <p>{tf("airNowHigh", { hi: today.hi })}</p>
          </MetricCard>

          <MetricCard href="#/farm?tab=irrigation" icon={Waves} iconTone="neutral" label={t("metricHumidity")} value={String(farm.sensor.humidity)} unit="%">
            <p>{farm.sensor.humidity < 55 ? t("dryAir") : t("humidAir")}</p>
          </MetricCard>

          <MetricCard href="#/farm?tab=irrigation" icon={CloudRain} iconTone="info" label={t("metricRain")} value={String(farm.rain.chance24)} unit="%">
            <p>{t("chance24")}</p>
            <p>{tf("expectedMm", { mm: fmtMm(farm.rain.mm24) })}</p>
            <p className="text-cream/50">{nextRainText}</p>
          </MetricCard>
        </div>
      </section>

      {/* Assistant + alerts */}
      <div className="rise grid gap-5 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]" style={{ animationDelay: "210ms" }}>
        <section aria-labelledby="assistant-title" className="glass-strong relative overflow-hidden rounded-[30px] p-5 sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full blur-3xl"
            style={{ background: "radial-gradient(circle at center, rgba(127,224,176,.22), rgba(4,20,14,0) 68%)" }}
          />
          <div className="relative flex items-start gap-3.5 sm:gap-4">
            <IconBadge tone="healthy" icon={Sparkles} size="md" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <h2 id="assistant-title" className="font-display text-[1.4rem] leading-tight text-cream">
                  {t("assistantTitle")}
                </h2>
                <Pill tone="neutral">{t("demoData")}</Pill>
              </div>
              <p className="mt-3 text-[16.5px] leading-relaxed font-medium text-cream sm:text-[17px]">
                {L(advice.primary)}
              </p>
              {advice.extra ? (
                <p className="mt-2.5 flex items-start gap-2 text-[14px] leading-relaxed text-amber">
                  <CircleAlert aria-hidden="true" className="mt-1 size-4 shrink-0" />
                  <span>{L(advice.extra)}</span>
                </p>
              ) : null}
            </div>
          </div>

          <div className="relative mt-5 flex flex-wrap gap-2.5 sm:pl-[60px]">
            <a href="#/farm?tab=irrigation" className={buttonClass("primary", "md")}>
              {t("openIrrigation")}
              <ArrowRight aria-hidden="true" className="size-4" />
            </a>
            {advice.extra ? (
              <a href="#/farm?tab=soil" className={buttonClass("secondary", "md")}>
                {t("openSoilAdvice")}
              </a>
            ) : null}
            <button
              type="button"
              onClick={onListen}
              aria-pressed={speaking}
              className={buttonClass(speaking ? "primary" : "secondary", "md")}
            >
              {speaking ? (
                <Square aria-hidden="true" className="size-3.5 fill-current" />
              ) : (
                <Volume2 aria-hidden="true" className="size-[18px]" />
              )}
              {speaking ? t("stopListening") : t("listen")}
            </button>
          </div>

          <details className="group relative mt-5 rounded-2xl border border-white/8 bg-white/[0.03]">
            <summary className="flex min-h-[46px] cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 text-[13px] font-bold text-cream/75 transition-colors hover:text-cream [&::-webkit-details-marker]:hidden">
              {t("basedOn")}
              <ChevronDown
                aria-hidden="true"
                className="size-4 shrink-0 transition-transform duration-300 group-open:rotate-180"
              />
            </summary>
            <div className="px-4 pb-4">
              <ul className="space-y-1.5 text-[12.5px] leading-relaxed text-cream/65">
                <li className="flex gap-2.5">
                  <span aria-hidden="true" className="mt-[7px] size-1 shrink-0 rounded-full bg-mint/70" />
                  <span>{tf("basedMoisture", { m: fmtMoisture(moisture) })}</span>
                </li>
                <li className="flex gap-2.5">
                  <span aria-hidden="true" className="mt-[7px] size-1 shrink-0 rounded-full bg-mint/70" />
                  <span>{tf("basedRain", { c: farm.rain.chance24, mm: fmtMm(farm.rain.mm24) })}</span>
                </li>
                <li className="flex gap-2.5">
                  <span aria-hidden="true" className="mt-[7px] size-1 shrink-0 rounded-full bg-mint/70" />
                  <span>{tf("basedPh", { ph: fmtPh(farm.sensor.ph) })}</span>
                </li>
              </ul>
              <p className="mt-3 text-[11.5px] leading-snug text-cream/45">{t("aiDemoNote")}</p>
            </div>
          </details>
        </section>

        <section aria-labelledby="alerts-title" className={cn(glassClass(), "flex flex-col rounded-[30px] p-5 sm:p-7")}>
          <h2 id="alerts-title" className="font-display text-[1.4rem] leading-tight text-cream">
            {t("alertsTitle")}
          </h2>

          {alerts.length === 0 ? (
            <div className="flex flex-1 flex-col items-start justify-center py-5">
              <IconBadge tone="healthy" icon={CircleCheck} size="lg" />
              <h3 className="font-display mt-4 text-[1.35rem] leading-tight text-cream">{t("noAlertsTitle")}</h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-cream/65">{t("noAlertsBody")}</p>
              <p className="mt-5 inline-flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-[13px] font-semibold text-cream/80">
                <CloudRain aria-hidden="true" className="size-4 shrink-0 text-sky" />
                {nextRainText} · {tf("expectedMm", { mm: fmtMm(farm.rain.mm24) })}
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              {alerts.map((alert) => (
                <a
                  key={alert.id}
                  href={`#/${alert.href}`}
                  onClick={() => markAlertRead(alert.id)}
                  className="glass-soft lift group flex items-start gap-3 rounded-2xl p-3.5 sm:p-4"
                >
                  <IconBadge tone={alert.tone} icon={alertIcon[alert.icon] ?? Sparkles} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] leading-snug font-bold text-cream">{L(alert.title)}</span>
                    <span className="mt-1 block text-[12.5px] leading-relaxed text-cream/65">{L(alert.body)}</span>
                    <span className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1.5">
                      <StatusPill tone={alert.tone} label={t(toneLabelKey(alert.tone))} />
                      <span className="inline-flex items-center gap-1 text-[12px] font-bold text-mint">
                        {L(alert.action)}
                        <ArrowRight
                          aria-hidden="true"
                          className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                        />
                      </span>
                    </span>
                  </span>
                </a>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
