import cropDisease from "@/assets/opt/crop-disease.webp";
import cropHealthy from "@/assets/opt/crop-healthy.webp";
import cropPest from "@/assets/opt/crop-sample.webp";
import cropStress from "@/assets/opt/crop-stress.webp";
import type { SampleKey } from "./data";

/** The four demo reference photos, shared by the picker and the photo check. */
export const SAMPLE_IMAGES: Record<SampleKey, string> = {
  pest: cropPest,
  healthy: cropHealthy,
  disease: cropDisease,
  stress: cropStress,
};
