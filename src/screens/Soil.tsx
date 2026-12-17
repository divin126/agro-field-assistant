import { useState } from "react";
import { ArrowRight, CircleCheck, FlaskConical, Info, LockKeyhole, Sprout, TriangleAlert, type LucideIcon } from "lucide-react";
import { cn } from "@/utils/cn";
import { STR } from "@/lib/i18n";
import { LEVEL_LABEL, assessSoil, fmtPh, getFertilizer, type Level, type Tone } from "@/lib/data";
import { useApp } from "@/lib/store";
import { PageIntro, FarmTabs } from "@/components/Shell";
import { PhScale } from "@/components/charts";
import { Button, ConfirmSheet, IconBadge, Pill, StatusPill, glassClass } from "@/components/ui";

function Step({
  state,
  index,
  title,
  desc,
}: {
  state: "done" | "current" | "waiting";
  index: number;
  title: string;
  desc: string;
}) {
  return (
    <li className="flex items-start gap-3">
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border text-[12px] font-extrabold",
          state === "done"
            ? "border-mint/40 bg-mint/15 text-mint"
            : state === "current"
              ? "border-amber/50 bg-amber/15 text-amber"
              : "border-white/15 bg-white/[0.04] text-cream/45"
        )}
      >
        {state === "done" ? <CircleCheck className="size-4" strokeWidth={2.2} /> : index}
      </span>
      <span className="min-w-0">
        <span className={cn("block text-[14px] leading-snug font-bold", state === "waiting" ? "text-cream/55" : "text-cream")}>
          {title}
        </span>
        <span className="mt-0.5 block text-[12.5px] leading-relaxed text-cream/60">{desc}</span>
      </span>
    </li>
  );
}

const levelTone = (level: Level): Tone => (level === "low" ? "attention" : level === "good" ? "healthy" : "neutral");

function FlowStep({
  icon: Icon,
  label,
  tone,
}: {
  icon: LucideIcon;
  label: string;
  tone: "neutral" | "attention" | "done" | "waiting";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px] leading-none font-bold",
        tone === "attention"
          ? "border-amber/40 bg-amber/10 text-amber"
          : tone === "done"
            ? "border-mint/35 bg-mint/10 text-mint"
            : tone === "waiting"
              ? "border-white/10 bg-white/[0.03] text-cream/45"
              : "border-white/14 bg-white/[0.05] text-cream/80"
      )}
    >
      <Icon aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.9} />
      {label}
    </span>
  );
}

export default function Soil() {
  const { t, tf, L, farm, farmId, rt, recordLime, notify } = useApp();
  const [limeOpen, setLimeOpen] = useState(false);
  const [agroOpen, setAgroOpen] = useState(false);

  const soil = assessSoil(farm, rt.limeApplied);
  const fert = getFertilizer(farm, rt.limeApplied);
  const ph = fmtPh(soil.ph);
  const npk = farm.npk;

  const npkRows = npk
    ? [
        { label: t("npkN"), value: `${npk.n} %`, level: npk.levels.n },
        { label: t("npkP"), value: `${npk.p} ppm`, level: npk.levels.p },
        { label: t("npkK"), value: `${npk.k} cmol/kg`, level: npk.levels.k },
      ]
    : [];

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageIntro eyebrow={t("demoReadingsNote")} title={t("soilTitle")} lead={t("soilLead")} />
      <FarmTabs active="soil" />

      {/* The order we follow, shown as a simple visual path */}
      <section
        aria-label={t("phFlowTitle")}
        className="rise glass-soft rounded-[24px] px-4 py-3.5 sm:px-5"
        style={{ animationDelay: "30ms" }}
      >
        <div className="flex flex-wrap items-center gap-x-2 gap-y-2.5">
          <span className="mr-1 hidden text-[10.5px] font-bold tracking-[0.16em] text-cream/45 uppercase sm:inline">
            {t("phFlowTitle")}
          </span>
          <FlowStep icon={FlaskConical} label={t("phFlowCheck")} tone="neutral" />
          <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-cream/30" />
          {soil.needsLime ? (
            <>
              <FlowStep
                icon={rt.limeApplied ? CircleCheck : TriangleAlert}
                label={t("phFlowLime")}
                tone={rt.limeApplied ? "done" : "attention"}
              />
              <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-cream/30" />
              <FlowStep
                icon={Sprout}
                label={t("phFlowFertilize")}
                tone={rt.limeApplied ? "neutral" : "waiting"}
              />
            </>
          ) : (
            <FlowStep icon={Sprout} label={t("phFlowGrow")} tone="done" />
          )}
        </div>
      </section>

      {/* pH first, then soil condition */}
      <div className="rise grid gap-4 sm:gap-5 lg:grid-cols-2" style={{ animationDelay: "40ms" }}>
        <section aria-labelledby="ph-title" className={cn(glassClass(), "p-5 sm:p-6")}>
          <div className="flex flex-wrap items-center gap-3">
            <IconBadge tone={soil.phTone} icon={FlaskConical} size="sm" />
            <h2 id="ph-title" className="font-display flex-1 text-[1.35rem] leading-tight text-cream">
              {t("phTitle")}
            </h2>
            <Pill tone={soil.phTone}>{L(soil.phCondition)}</Pill>
          </div>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-2">
            <span className="num text-[3.6rem] leading-none text-cream">{ph}</span>
            <span className="pb-1.5 text-[12px] font-semibold text-cream/55">
              {tf("phRange", { min: farm.phTarget[0], max: farm.phTarget[1] })}
            </span>
          </div>

          <div className="mt-5">
            <PhScale value={soil.ph} target={farm.phTarget} />
          </div>

          <p className="mt-5 flex items-start gap-2 border-t border-white/8 pt-4 text-[12.5px] leading-relaxed text-cream/65">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-mint" />
            <span>{t("phRule")}</span>
          </p>
        </section>

        <section aria-labelledby="condition-title" className={cn(glassClass(), "p-5 sm:p-6")}>
          <div className="flex flex-wrap items-center gap-3">
            <IconBadge tone={soil.healthTone} icon={Sprout} size="sm" />
            <h2 id="condition-title" className="font-display flex-1 text-[1.35rem] leading-tight text-cream">
              {t("soilConditionTitle")}
            </h2>
            <StatusPill tone={soil.healthTone} label={L(soil.healthLabel)} />
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 border-b border-white/8 pb-3 text-[13px]">
            <span className="text-cream/55">{t("soilTypeLabel")}</span>
            <span className="font-semibold text-cream/85">{L(farm.soilType)}</span>
          </div>

          <p className="mt-3 text-[14px] leading-relaxed text-cream/75">{L(soil.meaning)}</p>

          <div className="mt-5 border-t border-white/8 pt-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <h3 className="text-[13px] font-bold text-cream">{t("npkTitle")}</h3>
              <span className="text-[11px] text-cream/45">{t("npkNote")}</span>
            </div>

            {npk ? (
              <>
                <ul className="mt-3 space-y-1.5">
                  {npkRows.map((row) => (
                    <li
                      key={row.label}
                      className="glass-soft flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-2xl px-3.5 py-2.5"
                    >
                      <span className="text-[12.5px] font-semibold text-cream/75">{row.label}</span>
                      <span className="flex items-center gap-2.5">
                        <span className="num text-[15px] leading-none text-cream">{row.value}</span>
                        <Pill tone={levelTone(row.level)}>{L(LEVEL_LABEL[row.level])}</Pill>
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2.5 text-[11.5px] leading-snug text-cream/45">
                  {tf("npkSource", { days: npk.testedDaysAgo })}
                </p>
                <p className="mt-1 text-[11.5px] leading-snug text-cream/40">{t("npkRealNote")}</p>
              </>
            ) : (
              <p className="mt-3 text-[13px] leading-relaxed text-cream/60">{t("npkNote")}</p>
            )}
          </div>
        </section>
      </div>

      {/* Lime first when the soil is too acidic */}
      {soil.needsLime ? (
        rt.limeApplied ? (
          <section
            aria-labelledby="lime-recorded-title"
            className="rise glass rounded-[30px] p-5 sm:p-6"
            style={{ animationDelay: "110ms" }}
          >
            <div className="flex items-start gap-3.5">
              <IconBadge tone="info" icon={CircleCheck} size="md" />
              <div className="min-w-0">
                <h2 id="lime-recorded-title" className="font-display text-[1.4rem] leading-tight text-cream">
                  {t("limeRecordedBanner")}
                </h2>
                <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-cream/72">{t("limeRecordedBody")}</p>
              </div>
            </div>
            <ol className="mt-5 grid gap-4 sm:grid-cols-3">
              <Step state="done" index={1} title={t("stepCheckPh")} desc={tf("stepCheckPhDone", { ph })} />
              <Step state="done" index={2} title={t("stepLime")} desc={t("stepLimeDone")} />
              <Step state="done" index={3} title={t("stepFertilizer")} desc={t("stepFertilizerDone")} />
            </ol>
          </section>
        ) : (
          <section
            aria-labelledby="lime-alert-title"
            className="rise glass relative overflow-hidden rounded-[30px] p-5 sm:p-7"
            style={{
              animationDelay: "110ms",
              backgroundImage:
                "linear-gradient(150deg, rgba(255,210,138,.09) 0%, rgba(255,255,255,.035) 45%, rgba(255,255,255,.03) 100%)",
            }}
          >
            <span aria-hidden="true" className="absolute inset-y-7 left-0 w-1 rounded-r-full bg-amber/80" />
            <div className="flex items-start gap-3.5 sm:gap-4">
              <IconBadge tone="attention" icon={TriangleAlert} size="md" />
              <div className="min-w-0">
                <p className="eyebrow text-amber/80">{t("navFarm")}</p>
                <h2 id="lime-alert-title" className="font-display mt-1.5 text-[1.55rem] leading-tight text-cream">
                  {t("limeAlertTitle")}
                </h2>
                <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-cream/82">
                  {tf("limeAlertBody", { ph })}
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-8">
              <ol className="space-y-4">
                <Step state="done" index={1} title={t("stepCheckPh")} desc={tf("stepCheckPhDone", { ph })} />
                <Step state="current" index={2} title={t("stepLime")} desc={t("stepLimeWaiting")} />
                <Step state="waiting" index={3} title={t("stepFertilizer")} desc={t("stepFertilizerWaiting")} />
              </ol>

              <div className="glass-soft rounded-2xl p-4">
                <h3 className="text-[13px] font-bold text-cream">{t("limeHowMuch")}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-cream/75">{L(farm.limeEstimate ?? { en: "", rw: "" })}</p>
                <p className="mt-3 flex items-start gap-2 text-[12px] leading-relaxed text-cream/55">
                  <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-amber" />
                  <span>{t("limeTestNote")}</span>
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5 sm:pl-[58px]">
              <Button variant="primary" size="md" onClick={() => setLimeOpen(true)}>
                <CircleCheck aria-hidden="true" className="size-4" />
                {t("recordLime")}
              </Button>
              <Button variant="secondary" size="md" onClick={() => setAgroOpen(true)}>
                <Info aria-hidden="true" className="size-4" />
                {t("askAgronomist")}
              </Button>
            </div>
          </section>
        )
      ) : null}

      {/* Fertilizer: only after the pH / lime rule is satisfied */}
      {fert.locked ? (
        <section
          aria-labelledby="fert-title"
          className="rise glass rounded-[30px] p-5 sm:p-7"
          style={{ animationDelay: "170ms" }}
        >
          <div className="flex items-start gap-3.5 sm:gap-4">
            <IconBadge tone="neutral" icon={LockKeyhole} size="md" />
            <div className="min-w-0">
              <h2 id="fert-title" className="font-display text-[1.45rem] leading-tight text-cream">
                {t("fertLockedTitle")}
              </h2>
              <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-cream/72">{t("fertLockedBody")}</p>
              <p className="mt-3 flex items-start gap-2 text-[12.5px] leading-relaxed font-semibold text-amber">
                <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <span>{t("phRule")}</span>
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5 sm:pl-[60px]">
            <Button variant="secondary" size="md" onClick={() => setLimeOpen(true)}>
              <CircleCheck aria-hidden="true" className="size-4" />
              {t("recordLime")}
            </Button>
            <Button variant="ghost" size="md" onClick={() => setAgroOpen(true)}>
              <Info aria-hidden="true" className="size-4" />
              {t("askAgronomist")}
            </Button>
          </div>
        </section>
      ) : (
        <section
          aria-labelledby="fert-title"
          className="rise glass-strong relative overflow-hidden rounded-[30px] p-5 sm:p-7"
          style={{ animationDelay: "170ms" }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full blur-3xl"
            style={{ background: "radial-gradient(circle at center, rgba(127,224,176,.2), rgba(4,20,14,0) 68%)" }}
          />
          <div className="relative flex items-start gap-3.5 sm:gap-4">
            <IconBadge tone="healthy" icon={Sprout} size="md" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <h2 id="fert-title" className="font-display text-[1.45rem] leading-tight text-cream">
                  {t("fertTitle")}
                </h2>
                <Pill tone="neutral">{t("demoData")}</Pill>
              </div>
              <p className="mt-2.5 flex items-start gap-2 text-[13px] leading-relaxed font-semibold text-mint">
                <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <span>{fert.basis === "ph" ? tf("phCheckedGood", { ph }) : t("fertAfterLimeNote")}</span>
              </p>
            </div>
          </div>

          <dl className="relative mt-5 grid gap-3 sm:grid-cols-2">
            <div className="glass-soft rounded-2xl p-4">
              <dt className="text-[10.5px] leading-none font-bold tracking-[0.16em] text-cream/50 uppercase">
                {t("fertProduct")}
              </dt>
              <dd className="font-display mt-2 text-[1.7rem] leading-none text-cream">{L(fert.product ?? { en: "", rw: "" })}</dd>
            </div>
            <div className="glass-soft rounded-2xl p-4">
              <dt className="text-[10.5px] leading-none font-bold tracking-[0.16em] text-cream/50 uppercase">
                {t("fertDose")}
              </dt>
              <dd className="mt-2 text-[14px] leading-relaxed text-cream/85">{L(fert.dose ?? { en: "", rw: "" })}</dd>
            </div>
            <div className="glass-soft rounded-2xl p-4">
              <dt className="text-[10.5px] leading-none font-bold tracking-[0.16em] text-cream/50 uppercase">
                {t("fertTiming")}
              </dt>
              <dd className="mt-2 text-[13.5px] leading-relaxed text-cream/78">{L(fert.timing ?? { en: "", rw: "" })}</dd>
            </div>
            <div className="glass-soft rounded-2xl p-4">
              <dt className="text-[10.5px] leading-none font-bold tracking-[0.16em] text-cream/50 uppercase">
                {t("fertWhy")}
              </dt>
              <dd className="mt-2 text-[13.5px] leading-relaxed text-cream/78">{L(fert.why ?? { en: "", rw: "" })}</dd>
            </div>
            <div className="glass-soft rounded-2xl border-amber/20 p-4 sm:col-span-2">
              <dt className="flex items-center gap-2 text-[10.5px] leading-none font-bold tracking-[0.16em] text-amber/80 uppercase">
                <Info aria-hidden="true" className="size-3.5" />
                {t("fertNoteLabel")}
              </dt>
              <dd className="mt-2 text-[13px] leading-relaxed text-cream/70">{L(fert.note ?? { en: "", rw: "" })}</dd>
            </div>
          </dl>

          <p className="relative mt-4 text-[11.5px] leading-snug text-cream/45">{t("fertUnlockedNote")}</p>
        </section>
      )}

      <ConfirmSheet
        open={limeOpen}
        onClose={() => setLimeOpen(false)}
        onConfirm={() => {
          setLimeOpen(false);
          recordLime(farmId);
        }}
        title={t("limeSheetTitle")}
        icon={FlaskConical}
        tone="attention"
        confirmLabel={t("limeConfirm")}
        cancelLabel={t("limeCancel")}
      >
        <p>{t("limeSheetBody")}</p>
        <p className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 text-[13px] leading-relaxed text-cream/72">
          {tf("limeAlertBody", { ph })}
        </p>
      </ConfirmSheet>

      <ConfirmSheet
        open={agroOpen}
        onClose={() => setAgroOpen(false)}
        onConfirm={() => {
          setAgroOpen(false);
          notify(STR.requestRecordedToast);
        }}
        title={t("limeAggroSheetTitle")}
        icon={Info}
        tone="info"
        confirmLabel={t("agronomistConfirmBtn")}
        cancelLabel={t("cancel2")}
      >
        <p>{t("limeAggroSheetBody")}</p>
      </ConfirmSheet>
    </div>
  );
}
