import { useCallback, useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import {
  Camera,
  Check,
  CircleCheck,
  ImagePlus,
  Info,
  Leaf,
  LoaderCircle,
  ScanEye,
  ShieldCheck,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import leafArt from "@/assets/opt/leaf-3d.webp";
import { cn } from "@/utils/cn";
import { STR } from "@/lib/i18n";
import {
  SAMPLE_ORDER,
  SAMPLE_RESULTS,
  type CropCategory,
  type CropResult,
  type SampleKey,
  type Tone,
} from "@/lib/data";
import { MATCH_NOTE, PHOTO_CHECK_NOTE, screenLeafPhoto } from "@/lib/screen";
import { SAMPLE_IMAGES } from "@/lib/samples";
import { useApp } from "@/lib/store";
import { stamp } from "@/lib/utils";
import { PageIntro, FarmTabs } from "@/components/Shell";
import { Button, ConfirmSheet, IconBadge, Pill, StatusPill } from "@/components/ui";

const SAMPLE_LABEL_KEYS: Record<SampleKey, "sampleHealthy" | "samplePest" | "sampleDisease" | "sampleStress"> = {
  healthy: "sampleHealthy",
  pest: "samplePest",
  disease: "sampleDisease",
  stress: "sampleStress",
};

const metaFor = (category: CropCategory): { tone: Tone; icon: LucideIcon } => {
  if (category === "healthy") return { tone: "healthy", icon: CircleCheck };
  if (category === "unclear") return { tone: "neutral", icon: Info };
  return { tone: "attention", icon: TriangleAlert };
};

type Preview = { src: string; sampleKey?: SampleKey };
type AskTarget = { forCurrent: true } | { forCurrent: false; reportId: string };

export default function CropHealth() {
  const { t, L, lang, farmId, rt, saveReport, requestReview, notify } = useApp();

  const [preview, setPreview] = useState<Preview | null>(null);
  const [result, setResult] = useState<CropResult | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [step, setStep] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [askTarget, setAskTarget] = useState<AskTarget | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);
  const runRef = useRef(0);

  const resetPhoto = useCallback(() => {
    runRef.current++;
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setPreview(null);
    setResult(null);
    setSavedId(null);
    setAnalyzing(false);
    setStep(0);
    setDragOver(false);
    setAskTarget(null);
  }, []);

  // A photo from one farm never belongs to another farm's report.
  useEffect(() => {
    resetPhoto();
  }, [farmId, resetPhoto]);

  useEffect(
    () => () => {
      runRef.current++;
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    },
    []
  );

  const acceptFile = (file: File) => {
    if (analyzing) return;
    if (!file.type.startsWith("image/")) {
      notify(STR.uploadError, { buzz: false });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      notify(STR.uploadTooLarge, { buzz: false });
      return;
    }
    resetPhoto();
    let url: string;
    try {
      url = URL.createObjectURL(file);
    } catch {
      notify(STR.uploadError, { buzz: false });
      return;
    }
    objectUrlRef.current = url;
    setPreview({ src: url });
  };

  const onFilePicked = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) acceptFile(file);
  };

  const onDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    setDragOver(false);
    const file = event.dataTransfer.files?.[0];
    if (file) acceptFile(file);
  };

  const chooseSample = (key: SampleKey) => {
    if (analyzing) return;
    resetPhoto();
    setPreview({ src: SAMPLE_IMAGES[key], sampleKey: key });
  };

  const analyse = async () => {
    if (!preview || analyzing) return;
    const runId = ++runRef.current;
    const current = preview;
    setAnalyzing(true);
    setResult(null);
    setSavedId(null);
    setStep(0);
    const startedAt = Date.now();
    const stepTimer = window.setInterval(() => setStep((s) => Math.min(2, s + 1)), 650);
    try {
      const outcome = current.sampleKey
        ? SAMPLE_RESULTS[current.sampleKey]
        : await screenLeafPhoto(current.src);
      const minimum = current.sampleKey ? 1900 : 2300;
      await new Promise<void>((resolve) => {
        window.setTimeout(resolve, Math.max(0, minimum - (Date.now() - startedAt)));
      });
      if (runRef.current !== runId) return;
      setResult(outcome);
    } catch {
      if (runRef.current === runId) notify(STR.uploadError, { buzz: false });
    } finally {
      window.clearInterval(stepTimer);
      if (runRef.current === runId) setAnalyzing(false);
    }
  };

  const handleSave = () => {
    if (!result || savedId) return;
    const id = saveReport(farmId, { result, sampleKey: preview?.sampleKey });
    setSavedId(id);
    notify(STR.reportSavedToast);
  };

  const confirmAsk = () => {
    if (!askTarget) return;
    if (askTarget.forCurrent) {
      if (result) {
        if (savedId) {
          requestReview(farmId, savedId);
        } else {
          const id = saveReport(farmId, { result, sampleKey: preview?.sampleKey }, { reviewRequested: true });
          setSavedId(id);
          notify(STR.reviewRequestedToast);
        }
      }
    } else {
      requestReview(farmId, askTarget.reportId);
    }
    setAskTarget(null);
  };

  const reports = rt.activity
    .filter((item) => item.kind === "crop" && item.type === "report")
    .sort((a, b) => b.ts - a.ts);

  const savedItem = savedId ? rt.activity.find((item) => item.id === savedId) : undefined;
  const reviewRequested = savedItem?.reviewRequested === true;
  const meta = result ? metaFor(result.category) : null;
  const stepText = t(step === 0 ? "analyzeStep0" : step === 1 ? "analyzeStep1" : "analyzeStep2");

  const th = "text-[10.5px] leading-none font-bold tracking-[0.16em] text-cream/50 uppercase";

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageIntro eyebrow={t("demoData")} title={t("cropTitle")} lead={t("cropLead")} />
      <FarmTabs active="crop" />

      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        {/* Photo + preview */}
        <section
          aria-labelledby="photo-title"
          className="rise glass rounded-[30px] p-5 sm:p-6"
          style={{ animationDelay: "40ms" }}
          onDragOver={(event) => {
            event.preventDefault();
            if (!analyzing) setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
        >
          <div className="flex items-center gap-3">
            <IconBadge tone="healthy" icon={Camera} size="sm" />
            <h2 id="photo-title" className="font-display flex-1 text-[1.35rem] leading-tight text-cream">
              {t("photoTitle")}
            </h2>
            <span className="hidden text-[11.5px] text-cream/45 sm:block">{t("photoHint")}</span>
          </div>

          <div className="mt-4">
            {preview ? (
              <div className="relative overflow-hidden rounded-[26px] border border-white/10 bg-black/25">
                <img
                  src={preview.src}
                  alt={t("photoAlt")}
                  draggable={false}
                  className="aspect-[4/3] w-full object-cover"
                  onError={() => {
                    notify(STR.uploadError, { buzz: false });
                    resetPhoto();
                  }}
                />
                {analyzing ? (
                  <>
                    <div aria-hidden="true" className="absolute inset-0 bg-night/30" />
                    <div aria-hidden="true" className="scan-line" />
                    <div className="glass-strong absolute bottom-3 left-1/2 flex max-w-[92%] -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2.5 text-[12px] leading-tight font-bold whitespace-nowrap text-cream">
                      <LoaderCircle aria-hidden="true" className="size-4 shrink-0 animate-spin text-mint" />
                      <span className="truncate">{stepText}</span>
                    </div>
                  </>
                ) : null}
              </div>
            ) : (
              <div
                className={cn(
                  "relative flex min-h-[310px] flex-col items-center justify-center overflow-hidden rounded-[26px] border border-dashed p-5 text-center transition-colors duration-300 sm:min-h-[360px]",
                  dragOver ? "border-mint/60 bg-mint/[0.07]" : "border-white/15 bg-white/[0.02]"
                )}
              >
                <div aria-hidden="true" className="art-glow pointer-events-none absolute -right-14 -bottom-14 size-72 sm:size-80" />
                <img
                  src={leafArt}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="art-soft pointer-events-none absolute -right-10 -bottom-10 w-44 opacity-90 sm:w-56"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{ background: "radial-gradient(circle at 20% 20%, rgba(127,224,176,.12), rgba(4,20,14,0) 60%)" }}
                />
                <IconBadge tone="healthy" icon={Camera} size="lg" className="relative" />
                <p className="font-display relative mt-4 max-w-[16rem] text-[1.45rem] leading-tight text-cream">
                  {t("photoEmptyTitle")}
                </p>
                <p className="relative mt-2 max-w-xs text-[13px] leading-relaxed text-cream/65">{t("photoEmptyBody")}</p>
                <div className="relative mt-4 flex flex-wrap justify-center gap-2.5">
                  <Button variant="primary" size="md" onClick={() => cameraInputRef.current?.click()}>
                    <Camera aria-hidden="true" className="size-4" />
                    {t("takePhoto")}
                  </Button>
                  <Button variant="secondary" size="md" onClick={() => fileInputRef.current?.click()}>
                    <ImagePlus aria-hidden="true" className="size-4" />
                    {t("addPhoto")}
                  </Button>
                </div>
                <p className="relative mt-3 text-[11.5px] text-cream/40">{t("photoHint")}</p>
              </div>
            )}
          </div>

          {preview ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {analyzing ? (
                <Button variant="secondary" size="md" disabled className="w-full sm:w-auto">
                  <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                  {t("analyzing")}
                </Button>
              ) : result ? (
                <Button variant="secondary" size="md" onClick={resetPhoto}>
                  <Camera aria-hidden="true" className="size-4" />
                  {t("tryAnother")}
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="md"
                  className="w-full sm:w-auto"
                  onClick={() => {
                    void analyse();
                  }}
                >
                  <ScanEye aria-hidden="true" className="size-4" />
                  {t("analyze")}
                </Button>
              )}
              {!analyzing ? (
                <>
                  <Button variant="ghost" size="sm" onClick={() => cameraInputRef.current?.click()}>
                    <Camera aria-hidden="true" className="size-4" />
                    {t("takePhoto")}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => fileInputRef.current?.click()}>
                    <ImagePlus aria-hidden="true" className="size-4" />
                    {t("changePhoto")}
                  </Button>
                </>
              ) : null}
            </div>
          ) : null}

          <div className="mt-5 border-t border-white/8 pt-4">
            <p className={th}>{t("sampleTitle")}</p>
            <div className="no-scrollbar mt-2.5 flex gap-2 overflow-x-auto pb-1">
              {SAMPLE_ORDER.map((key) => {
                const on = preview?.sampleKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={analyzing}
                    aria-pressed={on}
                    onClick={() => chooseSample(key)}
                    className={cn(
                      "flex w-[104px] shrink-0 flex-col overflow-hidden rounded-2xl border text-left transition duration-300 active:scale-[.98] disabled:opacity-50",
                      on ? "border-mint/60 bg-mint/10" : "border-white/10 bg-white/[0.03] hover:border-white/25"
                    )}
                  >
                    <img
                      src={SAMPLE_IMAGES[key]}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      className="h-[68px] w-full object-cover"
                    />
                    <span
                      className={cn(
                        "px-2.5 py-2 text-[11.5px] leading-tight font-bold",
                        on ? "text-mint" : "text-cream/75"
                      )}
                    >
                      {t(SAMPLE_LABEL_KEYS[key])}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-3 text-[11.5px] leading-snug text-cream/40">{t("analysisRunsNote")}</p>

          <input
            ref={fileInputRef}
            className="hidden"
            type="file"
            accept="image/*"
            onChange={onFilePicked}
            aria-label={t("addPhoto")}
          />
          <input
            ref={cameraInputRef}
            className="hidden"
            type="file"
            accept="image/*"
            capture="environment"
            onChange={onFilePicked}
            aria-label={t("takePhoto")}
          />
        </section>

        {/* Result */}
        <section
          aria-labelledby="result-title"
          className="rise glass-strong relative overflow-hidden rounded-[30px] p-5 sm:p-6"
          style={{ animationDelay: "90ms" }}
        >
          {result && meta ? (
            <>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <p className="eyebrow">{t("resultTitle")}</p>
                <Pill tone={result.method === "demo" || result.demoMatch ? "neutral" : "info"}>
                  {result.method === "demo" || result.demoMatch ? t("methodDemo") : t("methodColour")}
                </Pill>
              </div>

              <div className="mt-3 flex items-start gap-3.5">
                <IconBadge tone={meta.tone} icon={meta.icon} size="md" />
                <h2 id="result-title" className="font-display text-[clamp(1.6rem,3vw,2.05rem)] leading-tight text-cream">
                  {L(result.title)}
                </h2>
              </div>

              {result.confidence !== null ? (
                <div className="mt-4">
                  <div className="flex items-center justify-between gap-3 text-[12px] font-bold text-cream/60">
                    <span>{t("confidenceLabel")}</span>
                    <span className="num text-[16px] text-cream">{result.confidence}%</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={t("confidenceLabel")}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={result.confidence}
                    className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10"
                  >
                    <div
                      className={cn("h-full rounded-full", meta.tone === "healthy" ? "bg-mint" : "bg-amber")}
                      style={{ width: `${result.confidence}%` }}
                    />
                  </div>
                </div>
              ) : null}

              <dl className="mt-5 space-y-3.5">
                {[
                  { label: t("whatWeNoticed"), text: L(result.detected) },
                  { label: t("whyItMatters"), text: L(result.why) },
                  { label: t("nextStep"), text: L(result.next) },
                ].map((row) => (
                  <div key={row.label} className="border-b border-white/8 pb-3.5 last:border-b-0 last:pb-0">
                    <dt className={th}>{row.label}</dt>
                    <dd className="mt-1.5 text-[14px] leading-relaxed text-cream/82">{row.text}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-4 flex items-start gap-2 text-[13px] leading-snug font-bold">
                {result.requiresConfirmation ? (
                  <>
                    <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber" />
                    <span className="text-amber">{t("confirmationRequired")}</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-mint" />
                    <span className="text-mint">{t("confirmationOk")}</span>
                  </>
                )}
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-cream/50">{t("preliminaryNote")}</p>

              {result.method === "device" || result.demoMatch ? (
                <div className="glass-soft mt-4 rounded-2xl p-4">
                  <p className="flex items-start gap-2 text-[12.5px] leading-relaxed text-cream/65">
                    <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-sky" />
                    <span>
                      <strong className="font-bold text-cream/80">{t("insightLabel")}: </strong>
                      {result.demoMatch ? L(MATCH_NOTE) : L(PHOTO_CHECK_NOTE)}
                    </span>
                  </p>
                </div>
              ) : null}

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                {savedId ? (
                  <Pill tone="healthy" icon={CircleCheck}>
                    {t("savedReport")}
                  </Pill>
                ) : (
                  <Button variant="primary" size="md" onClick={handleSave}>
                    <Check aria-hidden="true" className="size-4" />
                    {t("saveReport")}
                  </Button>
                )}
                {result.requiresConfirmation && !reviewRequested ? (
                  <Button variant="secondary" size="md" onClick={() => setAskTarget({ forCurrent: true })}>
                    <Info aria-hidden="true" className="size-4" />
                    {t("askAgronomist")}
                  </Button>
                ) : null}
                {reviewRequested ? (
                  <Pill tone="info" icon={Info}>
                    {t("reviewRequestedChip")}
                  </Pill>
                ) : null}
              </div>
            </>
          ) : (
            <div className="relative flex min-h-[340px] flex-col items-start justify-center sm:min-h-[430px]">
              <div aria-hidden="true" className="art-glow pointer-events-none absolute -right-16 -bottom-16 size-80 sm:size-96" />
              <img
                src={leafArt}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="art-soft pointer-events-none absolute -right-8 -bottom-8 w-52 opacity-90 sm:w-64"
              />
              <IconBadge tone="healthy" icon={Leaf} size="lg" className="relative" />
              <h2 id="result-title" className="font-display relative mt-4 max-w-xs text-[1.6rem] leading-tight text-cream">
                {t("resultEmptyTitle")}
              </h2>
              <p className="relative mt-3 max-w-sm text-[14px] leading-relaxed text-cream/68">{t("resultEmptyBody")}</p>
              <p className="relative mt-5 max-w-sm text-[11.5px] leading-snug text-cream/45">{t("preliminaryNote")}</p>
            </div>
          )}
        </section>
      </div>

      {/* Saved crop reports */}
      <section
        aria-labelledby="saved-title"
        className="rise glass rounded-[30px] p-5 sm:p-6"
        style={{ animationDelay: "140ms" }}
      >
        <div className="flex items-center gap-3">
          <IconBadge tone="neutral" icon={Leaf} size="sm" />
          <h2 id="saved-title" className="font-display flex-1 text-[1.35rem] leading-tight text-cream">
            {t("savedReportsTitle")}
          </h2>
        </div>

        {reports.length === 0 ? (
          <p className="mt-4 text-[13.5px] leading-relaxed text-cream/60">{t("savedReportsEmpty")}</p>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {reports.map((item) => {
              const pending = item.requiresConfirmation === true && !item.reviewRequested;
              const itemMeta = categoryMeta(item.category);
              const ItemIcon = itemMeta?.icon;
              const iconTone =
                itemMeta?.tone === "healthy" ? "text-mint" : itemMeta?.tone === "attention" ? "text-amber" : "text-cream/55";
              return (
                <li key={item.id} className="glass-soft flex flex-wrap items-center gap-3 rounded-2xl p-3.5">
                  {item.sampleKey ? (
                    <img
                      src={SAMPLE_IMAGES[item.sampleKey]}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      className="size-14 shrink-0 rounded-xl border border-white/10 object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="grid size-14 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-mint"
                    >
                      <Leaf className="size-6" strokeWidth={1.7} />
                    </span>
                  )}
                  <div className="min-w-0 flex-1 basis-44">
                    <p className="flex items-start gap-2 text-[13.5px] leading-snug font-bold text-cream">
                      {ItemIcon ? <ItemIcon aria-hidden="true" className={cn("mt-0.5 size-4 shrink-0", iconTone)} /> : null}
                      <span>{L(item.title)}</span>
                    </p>
                    <p className="mt-0.5 text-[11.5px] leading-snug text-cream/50">
                      {stamp(item.ts, lang)}
                      {item.confidence != null ? ` · ${t("confidenceLabel")}: ${item.confidence}%` : ""}
                    </p>
                    {item.status ? (
                      <span className="mt-2 inline-flex">
                        <StatusPill tone={item.tone ?? "neutral"} label={L(item.status)} />
                      </span>
                    ) : null}
                  </div>
                  {pending ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="shrink-0"
                      onClick={() => setAskTarget({ forCurrent: false, reportId: item.id })}
                    >
                      <Info aria-hidden="true" className="size-4" />
                      {t("askAgronomist")}
                    </Button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <ConfirmSheet
        open={askTarget !== null}
        onClose={() => setAskTarget(null)}
        onConfirm={confirmAsk}
        title={t("agronomistSheetTitle")}
        icon={Info}
        tone="info"
        confirmLabel={t("agronomistSheetConfirm")}
        cancelLabel={t("cancel2")}
      >
        <p>{t("agronomistSheetBody")}</p>
      </ConfirmSheet>
    </div>
  );
}

function categoryMeta(category: CropCategory | undefined): { tone: Tone; icon: LucideIcon } | null {
  if (!category) return null;
  return metaFor(category);
}
