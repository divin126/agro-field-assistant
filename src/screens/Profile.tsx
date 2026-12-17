import { useState } from "react";
import {
  Check,
  CircleCheck,
  CloudRain,
  Database,
  Droplets,
  Eye,
  Languages,
  Play,
  RotateCcw,
  ScanEye,
  Smartphone,
  Sprout,
  Users,
  Volume2,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/utils/cn";
import type { StrKey } from "@/lib/i18n";
import { FARM_IDS, FARMS, fmtArea, type Tone } from "@/lib/data";
import { useApp } from "@/lib/store";
import { go, initials } from "@/lib/utils";
import { Button, ConfirmSheet, IconBadge, Pill } from "@/components/ui";

const LANG_OPTIONS: { code: "en" | "rw"; label: string; native: string }[] = [
  { code: "en", label: "English", native: "Icyongereza" },
  { code: "rw", label: "Kinyarwanda", native: "Ikinyarwanda" },
];

const TOOLS: { icon: LucideIcon; labelKey: StrKey; statusKey: StrKey; tone: Tone }[] = [
  { icon: Droplets, labelKey: "toolSensor", statusKey: "statusSimulated", tone: "attention" },
  { icon: CloudRain, labelKey: "toolWeather", statusKey: "statusSimulated", tone: "attention" },
  { icon: ScanEye, labelKey: "toolAi", statusKey: "statusOnDevice", tone: "info" },
  { icon: Play, labelKey: "toolPump", statusKey: "statusSimulated", tone: "attention" },
  { icon: Smartphone, labelKey: "toolSms", statusKey: "statusNotConnected", tone: "neutral" },
  { icon: Database, labelKey: "toolCloud", statusKey: "statusNotConnected", tone: "neutral" },
  { icon: Users, labelKey: "toolAgronomist", statusKey: "statusSimulated", tone: "attention" },
];

const PLANNED: StrKey[] = [
  "plannedEsp32",
  "plannedDrones",
  "plannedBackend",
  "plannedAi",
  "plannedSms",
  "plannedAgro",
];

const ACCESSIBILITY: { key: "voice" | "vibration" | "biggerText"; icon: LucideIcon; titleKey: StrKey; bodyKey: StrKey }[] = [
  { key: "voice", icon: Volume2, titleKey: "voiceToggle", bodyKey: "voiceBody" },
  { key: "vibration", icon: Smartphone, titleKey: "vibrationToggle", bodyKey: "vibrationBody" },
  { key: "biggerText", icon: Eye, titleKey: "bigTextToggle", bodyKey: "bigTextBody" },
];

export default function Profile() {
  const { t, tf, L, lang, setLang, settings, setSetting, farmId, setFarmId, resetDemo } = useApp();
  const [resetOpen, setResetOpen] = useState(false);

  return (
    <div className="space-y-5 sm:space-y-6">
      <header className="max-w-2xl">
        <p className="eyebrow">{t("demoAccountChip")}</p>
        <h1 className="display mt-2 text-[clamp(2rem,4.6vw,2.95rem)] text-cream">{t("profileTitle")}</h1>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-cream/70">{t("profileLead")}</p>
      </header>

      {/* Farmer card */}
      <section
        aria-label={t("farmerLabel")}
        className="rise glass-strong relative overflow-hidden rounded-[30px] p-5 sm:p-7"
        style={{ animationDelay: "40ms" }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle at center, rgba(127,224,176,.2), rgba(4,20,14,0) 68%)" }}
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <span
            className="grid size-[72px] shrink-0 place-items-center rounded-full border border-white/15 font-display text-[1.6rem] text-mint"
            style={{ backgroundImage: "linear-gradient(140deg, rgba(169,232,201,.22), rgba(255,255,255,.04))" }}
            aria-hidden="true"
          >
            {initials(t("demoFarmerName"))}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h2 className="font-display text-[1.6rem] leading-tight text-cream">{t("demoFarmerName")}</h2>
              <Pill tone="neutral">{t("demoAccountChip")}</Pill>
            </div>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-cream/65">{t("demoFarmerRole")}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] leading-snug text-cream/55">
              <span>{t("regionName")}</span>
              <span aria-hidden="true" className="hidden text-cream/25 sm:inline">
                ·
              </span>
              <span>{t("groupName")}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <div className="space-y-5">
          {/* Language */}
          <section
            aria-labelledby="profile-language-title"
            className="rise glass rounded-[30px] p-5 sm:p-6"
            style={{ animationDelay: "90ms" }}
          >
            <div className="flex items-center gap-3">
              <IconBadge tone="info" icon={Languages} size="sm" />
              <h2 id="profile-language-title" className="font-display flex-1 text-[1.35rem] leading-tight text-cream">
                {t("languageTitle")}
              </h2>
            </div>
            <p className="mt-2.5 text-[13px] leading-relaxed text-cream/60">{t("languageBody")}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:max-w-md">
              {LANG_OPTIONS.map((option) => {
                const on = lang === option.code;
                return (
                  <button
                    key={option.code}
                    type="button"
                    onClick={() => setLang(option.code)}
                    aria-pressed={on}
                    className={cn(
                      "glass-soft lift flex min-h-[64px] items-center gap-3 rounded-2xl px-4 py-3 text-left",
                      on && "border-mint/50 bg-mint/[0.10]"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "grid size-6 shrink-0 place-items-center rounded-full border transition-colors duration-300",
                        on ? "border-mint bg-mint text-pine" : "border-white/25 text-transparent"
                      )}
                    >
                      <Check className="size-4" strokeWidth={2.6} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14px] leading-tight font-bold text-cream">{option.label}</span>
                      <span className="mt-0.5 block text-[12px] leading-tight text-cream/55">{option.native}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Accessibility */}
          <section
            aria-labelledby="profile-access-title"
            className="rise glass rounded-[30px] p-5 sm:p-6"
            style={{ animationDelay: "140ms" }}
          >
            <div className="flex items-center gap-3">
              <IconBadge tone="healthy" icon={Eye} size="sm" />
              <h2 id="profile-access-title" className="font-display flex-1 text-[1.35rem] leading-tight text-cream">
                {t("accessibilityTitle")}
              </h2>
            </div>

            <ul className="mt-4 divide-y divide-white/8">
              {ACCESSIBILITY.map((item) => {
                const value = settings[item.key];
                return (
                  <li key={item.key} className="flex flex-wrap items-center gap-x-3.5 gap-y-3 py-4 first:pt-1 last:pb-0">
                    <IconBadge tone="neutral" icon={item.icon} size="sm" />
                    <div className="min-w-0 flex-1 basis-48">
                      <p className="text-[14px] leading-snug font-bold text-cream">{t(item.titleKey)}</p>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-cream/60">{t(item.bodyKey)}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={value}
                      aria-label={t(item.titleKey)}
                      onClick={() => setSetting(item.key, !value)}
                      className="inline-flex shrink-0 items-center gap-2 rounded-full"
                    >
                      <span className="text-[11.5px] font-bold text-cream/50">
                        {value ? t("switchOn") : t("switchOff")}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "relative h-7 w-12 rounded-full border transition-colors duration-300",
                          value ? "border-mint/50 bg-mint" : "border-white/15 bg-white/10"
                        )}
                      >
                        <span
                          className={cn(
                            "absolute top-1/2 size-5 -translate-y-1/2 rounded-full shadow transition-all duration-300",
                            value ? "left-6 bg-pine" : "left-1 bg-cream/70"
                          )}
                        />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* My farms */}
          <section
            aria-labelledby="profile-farms-title"
            className="rise glass rounded-[30px] p-5 sm:p-6"
            style={{ animationDelay: "190ms" }}
          >
            <div className="flex items-center gap-3">
              <IconBadge tone="healthy" icon={Sprout} size="sm" />
              <h2 id="profile-farms-title" className="font-display flex-1 text-[1.35rem] leading-tight text-cream">
                {t("myFarms")}
              </h2>
            </div>
            <ul className="mt-4 space-y-2.5">
              {FARM_IDS.map((id) => {
                const farmOption = FARMS[id];
                const active = id === farmId;
                return (
                  <li key={id} className="glass-soft flex flex-wrap items-center gap-3 rounded-2xl p-4">
                    <IconBadge tone={active ? "healthy" : "neutral"} icon={Sprout} size="sm" />
                    <div className="min-w-0 flex-1 basis-40">
                      <p className="text-[13.5px] leading-snug font-bold text-cream">{L(farmOption.name)}</p>
                      <p className="mt-1 text-[11.5px] leading-snug text-cream/50">
                        {tf("heroFacts", {
                          crop: L(farmOption.crop),
                          area: fmtArea(farmOption.areaHa),
                          sector: L(farmOption.sector),
                        })}
                      </p>
                    </div>
                    {active ? (
                      <Pill tone="healthy" icon={CircleCheck}>
                        {t("viewingNow")}
                      </Pill>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="shrink-0"
                        onClick={() => {
                          setFarmId(id);
                          go("home");
                        }}
                      >
                        {t("viewFarm")}
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <div className="space-y-5">
          {/* Connected tools — honest status list */}
          <section
            aria-labelledby="profile-connected-title"
            className="rise glass rounded-[30px] p-5 sm:p-6"
            style={{ animationDelay: "110ms" }}
          >
            <div className="flex items-center gap-3">
              <IconBadge tone="info" icon={Database} size="sm" />
              <h2 id="profile-connected-title" className="font-display flex-1 text-[1.35rem] leading-tight text-cream">
                {t("connectedTitle")}
              </h2>
            </div>
            <p className="mt-2.5 text-[13px] leading-relaxed text-cream/60">{t("connectedBody")}</p>
            <ul className="mt-4 space-y-2">
              {TOOLS.map((tool) => (
                <li key={tool.labelKey} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-1.5">
                  <IconBadge tone={tool.tone} icon={tool.icon} size="sm" />
                  <span className="min-w-0 flex-1 basis-44 text-[13px] leading-snug text-cream/80">{t(tool.labelKey)}</span>
                  <Pill tone={tool.tone}>{t(tool.statusKey)}</Pill>
                </li>
              ))}
            </ul>
          </section>

          {/* Planned integrations */}
          <section
            aria-labelledby="profile-planned-title"
            className="rise glass rounded-[30px] p-5 sm:p-6"
            style={{ animationDelay: "160ms" }}
          >
            <div className="flex items-center gap-3">
              <IconBadge tone="neutral" icon={Users} size="sm" />
              <h2 id="profile-planned-title" className="font-display flex-1 text-[1.35rem] leading-tight text-cream">
                {t("plannedTitle")}
              </h2>
            </div>
            <p className="mt-2.5 text-[13px] leading-relaxed text-cream/60">{t("plannedBody")}</p>
            <ul className="mt-4 space-y-2">
              {PLANNED.map((key) => (
                <li key={key} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-1.5">
                  <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-mint/60" />
                  <span className="min-w-0 flex-1 basis-44 text-[13px] leading-snug text-cream/75">{t(key)}</span>
                  <Pill tone="neutral">{t("plannedChip")}</Pill>
                </li>
              ))}
            </ul>
          </section>

          {/* Demo & data */}
          <section
            aria-labelledby="profile-demo-title"
            className="rise glass rounded-[30px] p-5 sm:p-6"
            style={{ animationDelay: "210ms" }}
          >
            <div className="flex items-center gap-3">
              <IconBadge tone="attention" icon={RotateCcw} size="sm" />
              <h2 id="profile-demo-title" className="font-display flex-1 text-[1.35rem] leading-tight text-cream">
                {t("demoDataTitle")}
              </h2>
            </div>
            <p className="mt-2.5 text-[13px] leading-relaxed text-cream/60">{t("resetBody")}</p>
            <div className="mt-4">
              <Button variant="secondary" size="md" onClick={() => setResetOpen(true)}>
                <RotateCcw aria-hidden="true" className="size-4" />
                {t("resetDemo")}
              </Button>
            </div>
            <div className="glass-soft mt-5 rounded-2xl p-4">
              <h3 className="text-[13px] leading-snug font-bold text-cream">{t("aboutTitle")}</h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-cream/60">{t("aboutBody")}</p>
            </div>
          </section>
        </div>
      </div>

      <ConfirmSheet
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          setResetOpen(false);
          resetDemo();
        }}
        title={t("resetConfirmTitle")}
        icon={RotateCcw}
        tone="attention"
        confirmVariant="danger"
        confirmLabel={t("resetConfirmBtn")}
        cancelLabel={t("cancel")}
      >
        <p>{t("resetConfirmBody")}</p>
      </ConfirmSheet>
    </div>
  );
}
