import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { CircleCheck } from "lucide-react";
import { STR, fill, tr, type Lang, type Loc, type StrKey } from "./i18n";
import {
  CHOICE_TITLE,
  FARMS,
  PUMP_DEMO_SECONDS,
  buildInitialRuntime,
  choiceNote,
  evaluateIrrigation,
  getAlerts,
  type ActivityItem,
  type AlertItem,
  type Choice,
  type CropCategory,
  type CropResult,
  type Farm,
  type FarmId,
  type FarmRuntime,
  type SampleKey,
} from "./data";
import { go, sameDay, speechSupported, stopSpeaking, uid, vibrate } from "./utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface AppSettings {
  voice: boolean;
  vibration: boolean;
  biggerText: boolean;
}

export interface AppState {
  v: number;
  lang: Lang;
  onboarded: boolean;
  farmId: FarmId;
  settings: AppSettings;
  farms: Record<FarmId, FarmRuntime>;
}

export interface ReportInput {
  result: CropResult;
  sampleKey?: SampleKey;
}

export interface PumpState {
  farmId: FarmId;
  endsAt: number;
  totalSeconds: number;
}

interface ToastItem {
  id: number;
  text: string;
}

interface AppContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  L: (l: Loc) => string;
  t: (key: StrKey) => string;
  tf: (key: StrKey, vars?: Record<string, string | number>) => string;

  farmId: FarmId;
  farm: Farm;
  rt: FarmRuntime;
  setFarmId: (id: FarmId) => void;

  onboarded: boolean;
  completeWelcome: () => void;

  settings: AppSettings;
  setSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;

  alerts: AlertItem[];
  unreadCount: number;
  markAllRead: () => void;
  markAlertRead: (id: string) => void;

  todayChoice: Choice | null;
  chooseIrrigation: (farmId: FarmId, choice: Choice) => void;

  recordLime: (farmId: FarmId) => void;
  toggleDone: (farmId: FarmId, itemId: string) => void;
  saveReport: (farmId: FarmId, input: ReportInput, opts?: { reviewRequested?: boolean }) => string;
  requestReview: (farmId: FarmId, reportId: string) => void;

  pump: PumpState | null;
  pumpRemaining: number;
  startPump: (farmId: FarmId) => void;
  stopPump: () => void;

  notify: (text: Loc | string, opts?: { buzz?: boolean }) => void;
  resetDemo: () => void;
}

/* ------------------------------------------------------------------ */
/*  Storage helpers                                                    */
/* ------------------------------------------------------------------ */

const STORAGE_KEY = "agro-field-assistant:v1";

const freshSettings = (): AppSettings => ({
  voice: speechSupported(),
  vibration: true,
  biggerText: false,
});

const makeFresh = (): AppState => {
  const now = Date.now();
  return {
    v: 1,
    lang: "en",
    onboarded: false,
    farmId: "nyamata",
    settings: freshSettings(),
    farms: buildInitialRuntime(now),
  };
};

const isFarmId = (value: unknown): value is FarmId => value === "nyamata" || value === "rweru";

const loadState = (): AppState => {
  const fresh = makeFresh();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fresh;
    const parsed = JSON.parse(raw) as Partial<AppState> | null;
    if (!parsed || parsed.v !== 1 || !parsed.farms) return fresh;
    const ny = parsed.farms.nyamata;
    const rw = parsed.farms.rweru;
    if (!ny || !rw) return fresh;
    return {
      ...fresh,
      lang: parsed.lang === "rw" || parsed.lang === "en" ? parsed.lang : fresh.lang,
      onboarded: Boolean(parsed.onboarded),
      farmId: isFarmId(parsed.farmId) ? parsed.farmId : fresh.farmId,
      settings: { ...fresh.settings, ...(parsed.settings ?? {}) },
      farms: {
        nyamata: { ...ny, readAlerts: Array.isArray(ny.readAlerts) ? ny.readAlerts : [] },
        rweru: { ...rw, readAlerts: Array.isArray(rw.readAlerts) ? rw.readAlerts : [] },
      },
    };
  } catch {
    return fresh;
  }
};

/* ------------------------------------------------------------------ */
/*  Small record helpers                                               */
/* ------------------------------------------------------------------ */

const REPORT_MSG: Record<string, Loc> = {
  needsConfirmation: { en: "Needs confirmation", rw: "Bisaba kwemezwa" },
  reviewRequested: { en: "Review requested (demo)", rw: "Isuzuma ryasabwe (demo)" },
  noConfirmation: { en: "No confirmation needed", rw: "Ntibisaba kwemezwa" },
  noClear: { en: "No clear result", rw: "Nta gisubizo gisobanutse" },
  reviewOwn: {
    en: "If this is your own crop, ask an agronomist to look at the plants.",
    rw: "Niba iki ari igihingwa cyawe, saba inzobere mu buhinzi urebe ibihingwa.",
  },
  limeApplied: { en: "Lime application recorded", rw: "Ko washyize amakoro byanditswe" },
  limeBody: {
    en: "You recorded that lime was applied. Fertilizer guidance is now open for the next step — after the lime has worked into the soil.",
    rw: "Wanditse ko washyize amakoro. Inama z'ifumbire zifunguwe ku rukiko rukurikira — nyuma y'uko amakoro akora mu butaka.",
  },
  recorded: { en: "Recorded", rw: "Byanditswe" },
};

const reportStatus = (requires: boolean, requested: boolean, hasClearResult: boolean): Loc => {
  if (requested) return REPORT_MSG.reviewRequested;
  if (requires) return REPORT_MSG.needsConfirmation;
  if (!hasClearResult) return REPORT_MSG.noClear;
  return REPORT_MSG.noConfirmation;
};

const reportTone = (category: CropCategory, requires: boolean, requested: boolean): NonNullable<ActivityItem["tone"]> => {
  if (category === "healthy") return "healthy";
  if (category === "unclear") return "neutral";
  return requires && !requested ? "attention" : "info";
};

/* ------------------------------------------------------------------ */
/*  Provider                                                           */
/* ------------------------------------------------------------------ */

const AppCtx = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [pump, setPump] = useState<PumpState | null>(null);
  const [tick, setTick] = useState<number>(() => Date.now());
  const toastSeq = useRef(0);
  const pumpRef = useRef<PumpState | null>(null);
  pumpRef.current = pump;

  const { lang, farmId, settings, onboarded } = state;
  const farm = FARMS[farmId];
  const rt = state.farms[farmId];

  /* ---------- notify (toast + optional vibration) ---------- */
  const notify = useCallback(
    (text: Loc | string, opts?: { buzz?: boolean }) => {
      const id = ++toastSeq.current;
      const message = typeof text === "string" ? text : text[lang];
      setToasts((prev) => [...prev.slice(-2), { id, text: message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3800);
      const buzz = opts?.buzz ?? true;
      if (buzz && settings.vibration) vibrate(16);
    },
    [lang, settings.vibration]
  );

  /* ---------- persist + document-wide preferences ---------- */
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* private mode or full storage — the demo still works in memory */
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.lang = lang === "rw" ? "rw" : "en";
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle("text-large", settings.biggerText);
  }, [settings.biggerText]);

  useEffect(() => () => stopSpeaking(), []);

  /* ---------- pump timer (simulation only, never persisted) ---------- */
  useEffect(() => {
    if (!pump) return;
    const timer = window.setInterval(() => {
      const current = pumpRef.current;
      if (!current) return;
      const now = Date.now();
      if (now >= current.endsAt) {
        pumpRef.current = null;
        window.clearInterval(timer);
        setPump(null);
        const doneId = ++toastSeq.current;
        setToasts((prev) => [...prev.slice(-2), { id: doneId, text: tr(lang, "pumpFinishedToast") }]);
        window.setTimeout(() => setToasts((prev) => prev.filter((item) => item.id !== doneId)), 3800);
        if (settings.vibration) vibrate([18, 40, 18]);
      } else {
        setTick(now);
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [pump, lang, settings.vibration]);

  /* ---------- actions ---------- */
  const updateFarms = useCallback((id: FarmId, fn: (current: FarmRuntime) => FarmRuntime) => {
    setState((prev) => ({ ...prev, farms: { ...prev.farms, [id]: fn(prev.farms[id]) } }));
  }, []);

  const setFarmId = useCallback(
    (id: FarmId) => {
      if (id === farmId) return;
      setState((prev) => ({ ...prev, farmId: id }));
      const target = FARMS[id];
      notify({
        en: fill(STR.switchFarmToast.en, { farm: target.name.en }),
        rw: fill(STR.switchFarmToast.rw, { farm: target.name.rw }),
      });
    },
    [farmId, notify]
  );

  const completeWelcome = useCallback(() => {
    setState((prev) => ({ ...prev, onboarded: true }));
    go("home");
  }, []);

  const setSetting = useCallback(
    <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
      setState((prev) => ({ ...prev, settings: { ...prev.settings, [key]: value } }));
      notify(STR.settingSavedToast, { buzz: key === "vibration" ? value : true });
    },
    [notify]
  );

  const setLang = useCallback(
    (next: Lang) => {
      stopSpeaking();
      setState((prev) => ({ ...prev, lang: next }));
    },
    []
  );

  const alerts = useMemo(() => getAlerts(farm, rt), [farm, rt]);
  const unreadCount = useMemo(() => alerts.filter((a) => !rt.readAlerts.includes(a.id)).length, [alerts, rt.readAlerts]);

  const markAllRead = useCallback(() => {
    updateFarms(farmId, (current) => {
      const ids = alerts.map((a) => a.id);
      return { ...current, readAlerts: Array.from(new Set([...current.readAlerts, ...ids])) };
    });
  }, [alerts, farmId, updateFarms]);

  const markAlertRead = useCallback(
    (id: string) => {
      updateFarms(farmId, (current) =>
        current.readAlerts.includes(id) ? current : { ...current, readAlerts: [...current.readAlerts, id] }
      );
    },
    [farmId, updateFarms]
  );

  const chooseIrrigation = useCallback(
    (id: FarmId, choice: Choice) => {
      const targetFarm = FARMS[id];
      const current = state.farms[id];
      const active = current.todayChoice && sameDay(current.todayChoice.ts, Date.now()) ? current.todayChoice : null;
      if (active?.choice === choice) return;

      const plan = evaluateIrrigation(targetFarm);
      const note = choiceNote(targetFarm, plan, choice);
      const ts = Date.now();
      const item: ActivityItem = {
        id: uid(),
        ts,
        kind: "irrigation",
        type: "decision",
        title: CHOICE_TITLE[choice],
        body: note.text,
        tone: note.tone,
        status: REPORT_MSG.recorded,
      };
      updateFarms(id, (cur) => ({
        ...cur,
        todayChoice: { choice, ts },
        activity: [item, ...cur.activity],
      }));
      notify(STR.choiceNotedToast);
    },
    [notify, state.farms, updateFarms]
  );

  const recordLime = useCallback(
    (id: FarmId) => {
      updateFarms(id, (current) => {
        if (current.limeApplied) return current;
        const item: ActivityItem = {
          id: uid(),
          ts: Date.now(),
          kind: "soil",
          type: "record",
          title: REPORT_MSG.limeApplied,
          body: REPORT_MSG.limeBody,
          tone: "info",
          status: REPORT_MSG.recorded,
        };
        return { ...current, limeApplied: true, activity: [item, ...current.activity] };
      });
      notify(STR.limeToast);
    },
    [notify, updateFarms]
  );

  const toggleDone = useCallback(
    (id: FarmId, itemId: string) => {
      const target = state.farms[id]?.activity.find((a) => a.id === itemId);
      if (!target || target.type !== "recommendation") return;
      const nextDone = !target.done;
      updateFarms(id, (current) => ({
        ...current,
        activity: current.activity.map((a) => (a.id === itemId ? { ...a, done: nextDone } : a)),
      }));
      notify(nextDone ? STR.markDoneToast : STR.markUndoneToast);
    },
    [notify, state.farms, updateFarms]
  );

  const saveReport = useCallback(
    (id: FarmId, input: ReportInput, opts?: { reviewRequested?: boolean }): string => {
      const requested = Boolean(opts?.reviewRequested);
      const requires = input.result.requiresConfirmation;
      const category = input.result.category;
      const isClear = category !== "unclear";
      const item: ActivityItem = {
        id: uid(),
        ts: Date.now(),
        kind: "crop",
        type: "report",
        title: input.result.title,
        // A "could not assess" result should point the farmer to a human, not to fertilizer or a spray.
        body: category === "unclear" ? REPORT_MSG.reviewOwn : input.result.detected,
        tone: reportTone(category, requires, requested),
        status: reportStatus(requires, requested, isClear),
        confidence: input.result.confidence,
        sampleKey: input.sampleKey,
        category,
        requiresConfirmation: requires,
        reviewRequested: requested,
      };
      updateFarms(id, (current) => ({ ...current, activity: [item, ...current.activity] }));
      return item.id;
    },
    [updateFarms]
  );

  const requestReview = useCallback(
    (id: FarmId, reportId: string) => {
      updateFarms(id, (current) => ({
        ...current,
        activity: current.activity.map((a) =>
          a.id === reportId && a.type === "report"
            ? { ...a, reviewRequested: true, tone: "info", status: REPORT_MSG.reviewRequested }
            : a
        ),
      }));
      notify(STR.reviewRequestedToast);
    },
    [notify, updateFarms]
  );

  const startPump = useCallback(
    (id: FarmId) => {
      const seconds = PUMP_DEMO_SECONDS;
      const now = Date.now();
      setTick(now);
      setPump({ farmId: id, endsAt: now + seconds * 1000, totalSeconds: seconds });
      notify(STR.pumpStartToast);
    },
    [notify]
  );

  const stopPump = useCallback(() => {
    setPump(null);
  }, []);

  const resetDemo = useCallback(() => {
    stopSpeaking();
    setPump(null);
    setToasts([]);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setState(makeFresh());
    go("welcome");
  }, []);

  /* ---------- derived value ---------- */
  const L = useCallback((l: Loc) => l[lang], [lang]);
  const t = useCallback((key: StrKey) => tr(lang, key), [lang]);
  const tf = useCallback(
    (key: StrKey, vars?: Record<string, string | number>) => fill(STR[key][lang], vars),
    [lang]
  );

  const pumpRemaining = pump ? Math.max(0, Math.ceil((pump.endsAt - tick) / 1000)) : 0;
  const todayChoice: Choice | null =
    rt.todayChoice && sameDay(rt.todayChoice.ts, Date.now()) ? rt.todayChoice.choice : null;

  const value = useMemo<AppContextValue>(
    () => ({
      lang,
      setLang,
      L,
      t,
      tf,
      farmId,
      farm,
      rt,
      setFarmId,
      onboarded,
      completeWelcome,
      settings,
      setSetting,
      alerts,
      unreadCount,
      markAllRead,
      markAlertRead,
      todayChoice,
      chooseIrrigation,
      recordLime,
      toggleDone,
      saveReport,
      requestReview,
      pump,
      pumpRemaining,
      startPump,
      stopPump,
      notify,
      resetDemo,
    }),
    [
      lang, L, t, tf, farmId, farm, rt, setFarmId, onboarded, completeWelcome, settings, setSetting,
      alerts, unreadCount, markAllRead, markAlertRead, todayChoice, chooseIrrigation, recordLime,
      toggleDone, saveReport, requestReview, pump, pumpRemaining, startPump, stopPump, notify,
      resetDemo, setLang,
    ]
  );

  return (
    <AppCtx.Provider value={value}>
      {children}
      {typeof document !== "undefined" &&
        createPortal(
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none fixed inset-x-0 bottom-[104px] z-[90] flex flex-col items-center gap-2 px-4 sm:bottom-[116px] lg:bottom-8"
          >
            {toasts.map((toast) => (
              <div
                key={toast.id}
                className="rise glass-strong flex max-w-md items-start gap-2.5 rounded-2xl px-4 py-3 text-[13.5px] leading-snug font-semibold text-cream shadow-2xl"
              >
                <CircleCheck aria-hidden className="mt-0.5 size-[18px] shrink-0 text-mint" />
                <span>{toast.text}</span>
              </div>
            ))}
          </div>,
          document.body
        )}
    </AppCtx.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}
