import type { Loc } from "./i18n";
import { RESULT_TITLES, SAMPLE_ORDER, SAMPLE_RESULTS, type CropResult, type SampleKey } from "./data";
import { SAMPLE_IMAGES } from "./samples";

/**
 * Leaf-photo check — an honest placeholder for the future AI service.
 *
 * There is no trained image model in this prototype. What this module does is
 * small, local and explainable: it shrinks the photo to a 12×12 colour
 * thumbnail and compares it with the four demo reference photos. If the photo
 * clearly matches a demo image, it returns that demo finding and says so. Any
 * other photo gets a plain "cannot assess this photo" response.
 *
 * Nothing leaves the device, and any matched demo finding still asks for
 * agronomist confirmation before action.
 */

export const PHOTO_CHECK_NOTE: Loc = {
  en: "This prototype has no trained image model yet. It only compared your photo with its four demo photos, on this device.",
  rw: "Iki kigeragezo nta modelike y'ifoto yigishijwe ifite. Kigereranyije gusa ifoto yawe n'amafoto ane y'urugero, kuri iki gikoresho.",
};

const MATCH_NOTE: Loc = {
  en: "Your photo looks like one of the demo photos. This is the demo finding for that photo — not a diagnosis of your own plant.",
  rw: "Ifoto yawe isa n'Imwe mu mafoto y'urugero. Iki ni igisubizo cy'urugero kuri iyo foto — ntabwo ari isuzuma ry'igihingwa cyawe.",
};

const loc = (en: string, rw: string): Loc => ({ en, rw });

const SIZE = 12;

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image-load-failed"));
    img.src = src;
  });

/** Centre-cropped, average-downsampled colour thumbnail (SIZE×SIZE×3, 0–255). */
const thumbnail = async (src: string): Promise<Uint8Array> => {
  const img = await loadImage(src);
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("canvas-unavailable");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) throw new Error("image-empty");
  const side = Math.min(iw, ih);
  ctx.drawImage(img, (iw - side) / 2, (ih - side) / 2, side, side, 0, 0, SIZE, SIZE);
  const { data } = ctx.getImageData(0, 0, SIZE, SIZE);
  const out = new Uint8Array(SIZE * SIZE * 3);
  for (let i = 0, j = 0; i < data.length; i += 4, j += 3) {
    out[j] = data[i];
    out[j + 1] = data[i + 1];
    out[j + 2] = data[i + 2];
  }
  return out;
};

/** Mean absolute difference per channel, 0–1. */
const distance = (a: Uint8Array, b: Uint8Array): number => {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i]);
  return sum / (a.length * 255);
};

const referenceCache = new Map<SampleKey, Promise<Uint8Array>>();

const reference = (key: SampleKey): Promise<Uint8Array> => {
  const cached = referenceCache.get(key);
  if (cached) return cached;
  const next = thumbnail(SAMPLE_IMAGES[key]);
  referenceCache.set(key, next);
  return next;
};

const MATCH_THRESHOLD = 0.035;

export async function screenLeafPhoto(objectUrl: string): Promise<CropResult> {
  const uploaded = await thumbnail(objectUrl);

  let best: { key: SampleKey; score: number } | null = null;
  for (const key of SAMPLE_ORDER) {
    try {
      const score = distance(uploaded, await reference(key));
      if (!best || score < best.score) best = { key, score };
    } catch {
      /* a reference that cannot be read is simply skipped */
    }
  }

  if (best && best.score <= MATCH_THRESHOLD) {
    const fixture: CropResult = SAMPLE_RESULTS[best.key];
    return { ...fixture, title: RESULT_TITLES[best.key], method: "device", demoMatch: true };
  }

  return {
    category: "unclear",
    title: RESULT_TITLES.unclear,
    confidence: null,
    method: "device",
    detected: loc(
      "We cannot check this photo reliably in the prototype.",
      "Ntitwashoboye kugenzura iyi foto twizeye muri iki kigeragezo."
    ),
    why: loc(
      "Agro-field Assistant does not have a trained crop-disease model yet. It can only compare a photo with its demo photos, and this one did not match any of them.",
      "Agro-field Assistant ntiraba ifite modelike yigishijwe y'indwara z'ibihingwa. Ishobora gusa kugereranya ifoto n'amafoto y'urugero, ariko iyi nta kimwe muri yo ihuye na cyo."
    ),
    next: loc(
      "For now, choose one of the demo photos to see how the analysis will work. For your own crop, ask an agronomist or your extension worker to look at the plants.",
      "Ubu, hitamo imwe mu mafoto y'urugero kugira ngo ubone uko isesengura rizakora. Ku gihingwa cyawe, saba inzobere mu buhinzi cyangwa umukozi w'ubuhinzi w'akarere kugenzura ibihingwa."
    ),
    requiresConfirmation: false,
  };
}

export { MATCH_NOTE };
