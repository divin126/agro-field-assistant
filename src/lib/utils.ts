import { useEffect, useState } from "react";
import type { Lang } from "./i18n";

/* ------------------------------------------------------------------ */
/*  Dates & time                                                       */
/* ------------------------------------------------------------------ */

export const MONTHS_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
export const MONTHS_EN_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTHS_RW = [
  "Mutarama", "Gashyantare", "Werurwe", "Mata", "Gicurasi", "Kamena",
  "Nyakanga", "Kanama", "Nzeri", "Ukwakira", "Ugushyingo", "Ukuboza",
];
const WEEKDAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEKDAYS_EN_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAYS_RW = ["Kucyumweru", "Kuwa mbere", "Kuwa kabiri", "Kuwa gatatu", "Kuwa kane", "Kuwa gatanu", "Kuwa gatandatu"];

export const sameDay = (a: number | Date, b: number | Date): boolean => {
  const x = new Date(a);
  const y = new Date(b);
  return x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth() && x.getDate() === y.getDate();
};

export const startOfDay = (ts: number): number => {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

export const clockTime = (ts: number): string => {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

export const shortDate = (ts: number, lang: Lang): string => {
  const d = new Date(ts);
  return lang === "rw" ? `${d.getDate()} ${MONTHS_RW[d.getMonth()]}` : `${d.getDate()} ${MONTHS_EN_SHORT[d.getMonth()]}`;
};

export const longDate = (ts: number, lang: Lang): string => {
  const d = new Date(ts);
  if (lang === "rw") return `${WEEKDAYS_RW[d.getDay()]}, ${d.getDate()} ${MONTHS_RW[d.getMonth()]} ${d.getFullYear()}`;
  return `${WEEKDAYS_EN[d.getDay()]}, ${d.getDate()} ${MONTHS_EN[d.getMonth()]}`;
};

/** "Today · 07:20", "Yesterday · 16:40", "12 March · 08:10" */
export const stamp = (ts: number, lang: Lang, now: number = Date.now()): string => {
  const day = sameDay(ts, now)
    ? lang === "rw" ? "Uyu munsi" : "Today"
    : sameDay(ts, now - 86400000)
      ? lang === "rw" ? "Ejo hashize" : "Yesterday"
      : shortDate(ts, lang);
  return `${day} · ${clockTime(ts)}`;
};

/** Label for a forecast day: Today, Tomorrow, then weekday names. */
export const forecastDayLabel = (offset: number, lang: Lang, now: number = Date.now()): string => {
  if (offset === 0) return lang === "rw" ? "Uyu munsi" : "Today";
  if (offset === 1) return lang === "rw" ? "Ejo" : "Tomorrow";
  const d = new Date(now + offset * 86400000);
  return lang === "rw" ? WEEKDAYS_RW[d.getDay()] : WEEKDAYS_EN_SHORT[d.getDay()];
};

/* ------------------------------------------------------------------ */
/*  Hash router (no dependency, shareable links, working back button)  */
/* ------------------------------------------------------------------ */

export type RouteName = "welcome" | "home" | "farm" | "advice" | "profile";
export type FarmTab = "irrigation" | "soil" | "crop";
export interface Route {
  name: RouteName | "";
  tab: FarmTab | null;
}

export const parseHash = (hash: string): Route => {
  if (!hash || !hash.startsWith("#/")) return { name: "", tab: null };
  const [rawPath, rawQuery = ""] = hash.slice(2).split("?");
  const path = (rawPath || "").replace(/\/+$/, "");
  const params = new URLSearchParams(rawQuery);
  const tabParam = params.get("tab");
  const tab: FarmTab | null =
    tabParam === "soil" || tabParam === "crop" || tabParam === "irrigation" ? tabParam : null;
  if (path === "welcome" || path === "home" || path === "farm" || path === "advice" || path === "profile") {
    return { name: path, tab: path === "farm" ? tab ?? "irrigation" : null };
  }
  return { name: "", tab: null };
};

export const useHashRoute = (): Route => {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", onChange);
    if (!window.location.hash) window.history.replaceState(null, "", "#/");
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
};

export const hrefFor = (path: string): string => `#/${path}`;

export const go = (path: string): void => {
  window.location.hash = `#/${path}`;
};

/* ------------------------------------------------------------------ */
/*  Speech & touch feedback                                            */
/* ------------------------------------------------------------------ */

export const speechSupported = (): boolean =>
  typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";

export const stopSpeaking = (): void => {
  if (speechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
  }
};

type SpeakResult = "ok" | "unsupported" | "no-voice";

const pickVoice = (lang: Lang): SpeechSynthesisVoice | null => {
  let voices: SpeechSynthesisVoice[] = [];
  try {
    voices = window.speechSynthesis.getVoices();
  } catch {
    return null;
  }
  if (lang === "rw") {
    return voices.find((v) => v.lang.toLowerCase().startsWith("rw")) ?? null;
  }
  return (
    voices.find((v) => /^en[-_]GB/i.test(v.lang)) ??
    voices.find((v) => v.lang.toLowerCase().startsWith("en")) ??
    null
  );
};

export const speakText = (text: string, lang: Lang, onEnd?: () => void): SpeakResult => {
  if (!speechSupported()) return "unsupported";
  const voice = pickVoice(lang);
  if (lang === "rw" && !voice) return "no-voice";
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === "rw" ? "rw-RW" : voice?.lang ?? "en-GB";
    if (voice) utterance.voice = voice;
    utterance.rate = 0.94;
    utterance.pitch = 1;
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
    return "ok";
  } catch {
    return "unsupported";
  }
};

export const vibrate = (pattern: number | number[] = 18): void => {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(pattern);
  } catch {
    /* ignore */
  }
};

/* ------------------------------------------------------------------ */
/*  Misc                                                               */
/* ------------------------------------------------------------------ */

export const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));

export const uid = (): string => {
  try {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  } catch {
    /* ignore */
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
};

export const initials = (name: string): string =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

export const mmToClock = (seconds: number): string => {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
