import { ArrowRight, Check, Droplets, Languages, Sparkles, Sprout } from "lucide-react";
import heroFarm from "@/assets/opt/hero-farm.webp";
import { cn } from "@/utils/cn";
import type { Lang } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import { Ambient } from "@/components/Ambient";
import { Logo, Pill, buttonClass } from "@/components/ui";

const LANG_OPTIONS: { code: Lang; label: string; native: string }[] = [
  { code: "en", label: "English", native: "Icyongereza" },
  { code: "rw", label: "Kinyarwanda", native: "Ikinyarwanda" },
];

export default function Welcome() {
  const { t, lang, setLang, completeWelcome } = useApp();

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <Ambient />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[1240px] flex-col px-5 py-6 sm:px-8 lg:px-12 lg:py-8">
        <header className="flex items-center justify-between gap-4">
          <Logo />
          <Pill tone="healthy" icon={Sprout} className="hidden sm:inline-flex">
            {t("builtFor")}
          </Pill>
        </header>

        <main className="grid flex-1 content-center gap-x-10 gap-y-7 py-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-center lg:gap-x-12 lg:py-6">
          {/* Headline */}
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <p className="eyebrow flex items-center gap-2 text-mint/80">
              <Sprout aria-hidden="true" className="size-4 shrink-0" />
              {t("welcomeEyebrow")}
            </p>
            <h1 className="display mt-5 text-[clamp(2.7rem,7vw,4.7rem)] text-cream">
              {t("welcomeH1a")}
              <br />
              <em className="font-display font-normal text-mint italic">{t("welcomeH1b")}</em>
            </h1>
            <p className="mt-5 max-w-md text-[17px] leading-relaxed font-semibold text-cream/90 sm:text-[18px]">
              {t("welcomeLead")}
            </p>
            <p className="mt-2 max-w-md text-[14.5px] leading-relaxed text-cream/65">{t("welcomeBody")}</p>
          </div>

          {/* Language + entry */}
          <div className="min-w-0 lg:col-start-1 lg:row-start-2 lg:mt-7">
            <p id="welcome-lang-label" className="eyebrow flex items-center gap-2">
              <Languages aria-hidden="true" className="size-4 shrink-0 text-mint" />
              {t("chooseLanguage")}
            </p>
            <div role="group" aria-labelledby="welcome-lang-label" className="mt-3 grid grid-cols-2 gap-3 sm:max-w-md">
              {LANG_OPTIONS.map((option) => {
                const on = lang === option.code;
                return (
                  <button
                    key={option.code}
                    type="button"
                    onClick={() => setLang(option.code)}
                    aria-pressed={on}
                    className={cn(
                      "glass-soft lift flex min-h-[70px] items-center gap-3 rounded-2xl px-4 py-3 text-left",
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
                      <span className="block text-[14.5px] leading-tight font-bold text-cream">{option.label}</span>
                      <span className="mt-0.5 block text-[12px] leading-tight text-cream/55">{option.native}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={completeWelcome}
              className={buttonClass("primary", "lg", "mt-5 w-full sm:max-w-md")}
            >
              {t("getStarted")}
              <ArrowRight aria-hidden="true" className="size-[18px]" />
            </button>

            <p className="mt-4 flex items-center gap-2 text-[12.5px] text-cream/60">
              <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center rounded-full bg-mint/15 text-mint">
                <Check className="size-3" strokeWidth={3} />
              </span>
              {t("noAccount")}
            </p>
            <p className="mt-3 max-w-md text-[12.5px] leading-relaxed font-semibold tracking-wide text-mint/80">
              {t("welcomeCore")}
            </p>
          </div>

          {/* 3D farm illustration */}
          <div className="relative mx-auto w-full max-w-[320px] sm:max-w-[400px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-w-[560px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2 art-glow"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-6 rounded-full opacity-70 blur-3xl"
              style={{ background: "radial-gradient(circle at 55% 45%, rgba(127,224,176,.3), rgba(4,20,14,0) 66%)" }}
            />
            <img
              src={heroFarm}
              alt={t("heroAltWelcome")}
              draggable={false}
              className="art-soft relative aspect-square w-full object-contain"
            />

            <div
              className="floaty glass-strong absolute top-[12%] right-0 flex items-center gap-2.5 rounded-2xl px-3 py-2.5 sm:px-3.5 sm:py-3"
              style={{ animationDelay: "1.1s" }}
            >
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-xl border border-mint/25 bg-mint/10 text-mint"
              >
                <Sparkles className="size-4" strokeWidth={1.9} />
              </span>
              <span className="max-w-[128px] text-[12px] leading-tight font-bold text-cream sm:max-w-none sm:text-[12.5px]">
                {t("welcomeChipAdvice")}
              </span>
            </div>

            <div className="floaty glass-strong absolute bottom-[11%] left-0 flex items-center gap-2.5 rounded-2xl px-3 py-2.5 sm:px-3.5 sm:py-3">
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-xl border border-sky/25 bg-sky/10 text-sky"
              >
                <Droplets className="size-4" strokeWidth={1.9} />
              </span>
              <span className="leading-tight">
                <span className="block text-[12px] font-bold text-cream sm:text-[12.5px]">{t("welcomeChipMoisture")}</span>
                <span className="text-[11.5px] text-cream/55">{t("welcomeChipNote")}</span>
              </span>
            </div>
          </div>
        </main>

        <footer className="text-[12px] leading-relaxed text-cream/45">{t("welcomeNote")}</footer>
      </div>
    </div>
  );
}
