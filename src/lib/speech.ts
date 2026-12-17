import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang } from "./i18n";
import { speakText, stopSpeaking } from "./utils";

export type SpeechOutcome = "ok" | "stopped" | "unsupported" | "no-voice";

/**
 * Small wrapper around the browser's speech synthesis.
 * Voice availability depends on the device; Kinyarwanda needs an rw voice.
 */
export function useSpeech() {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const tokenRef = useRef(0);
  const speakingRef = useRef<string | null>(null);

  useEffect(
    () => () => {
      tokenRef.current++;
      stopSpeaking();
    },
    []
  );

  const stop = useCallback(() => {
    tokenRef.current++;
    speakingRef.current = null;
    setSpeakingId(null);
    stopSpeaking();
  }, []);

  const toggle = useCallback(
    (id: string, text: string, lang: Lang): SpeechOutcome => {
      if (speakingRef.current === id) {
        stop();
        return "stopped";
      }
      const token = ++tokenRef.current;
      const outcome = speakText(text, lang, () => {
        if (tokenRef.current === token) {
          speakingRef.current = null;
          setSpeakingId(null);
        }
      });
      if (outcome === "ok") {
        speakingRef.current = id;
        setSpeakingId(id);
      }
      return outcome;
    },
    [stop]
  );

  return { speakingId, toggle, stop };
}
