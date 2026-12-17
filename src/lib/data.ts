import { STR, fill, fillLoc, type Loc, type StrKey } from "./i18n";
import { clamp } from "./utils";

/* ------------------------------------------------------------------ */
/*  Shared types                                                       */
/* ------------------------------------------------------------------ */

export type FarmId = "nyamata" | "rweru";
export type Tone = "healthy" | "attention" | "action" | "info" | "neutral";
export type Choice = "water" | "wait" | "skip";
export type PlanStatus = "water-now" | "wait" | "skip";
export type Cond = "sun" | "partly" | "cloud" | "rain";
export type Level = "low" | "medium" | "good";
export type SampleKey = "healthy" | "pest" | "disease" | "stress";
export type CropCategory = "healthy" | "pest" | "disease" | "stress" | "unclear";
export type ActivityKind = "advice" | "irrigation" | "soil" | "crop";
export type ActivityType = "recommendation" | "decision" | "report" | "record";
export type HealthStatus = "healthy" | "attention" | "action";
export type WeatherKind = "partly" | "rain" | "sun";

const p = (en: string, rw: string): Loc => ({ en, rw });
const fromKey = (key: StrKey): Loc => ({ en: STR[key].en, rw: STR[key].rw });

export const PUMP_DEMO_SECONDS = 45;
export const SAMPLE_ORDER: SampleKey[] = ["pest", "healthy", "disease", "stress"];

export interface ForecastDay {
  cond: Cond;
  hi: number;
  lo: number;
  chance: number;
  mm: number;
}

export interface NpkReading {
  n: number;
  p: number;
  k: number;
  levels: { n: Level; p: Level; k: Level };
  testedDaysAgo: number;
}

export interface Farm {
  id: FarmId;
  name: Loc;
  sector: Loc;
  district: Loc;
  areaHa: number;
  crop: Loc;
  cropNoun: Loc;
  stage: Loc;
  soilType: Loc;
  sensor: {
    moisture: number;
    ph: number;
    tempC: number;
    humidity: number;
    lastSyncMin: number;
    batteryPct: number;
    deviceId: string;
  };
  targetMoisture: [number, number];
  phTarget: [number, number];
  npk?: NpkReading;
  rain: { chance24: number; mm24: number; chance48: number; mm48: number };
  forecast: ForecastDay[];
  trend: number[];
  limeEstimate?: Loc;
  fertRateKgHa: number;
}

export interface ActivityItem {
  id: string;
  ts: number;
  kind: ActivityKind;
  type: ActivityType;
  title: Loc;
  body?: Loc;
  tone?: Tone;
  status?: Loc;
  done?: boolean;
  confidence?: number | null;
  sampleKey?: SampleKey;
  category?: CropCategory;
  requiresConfirmation?: boolean;
  reviewRequested?: boolean;
}

export interface FarmRuntime {
  activity: ActivityItem[];
  limeApplied: boolean;
  todayChoice: { choice: Choice; ts: number } | null;
  readAlerts: string[];
}

export interface AlertItem {
  id: string;
  tone: Tone;
  icon: "water" | "lime" | "review";
  title: Loc;
  body: Loc;
  action: Loc;
  href: string;
}

export interface CropResult {
  category: CropCategory;
  title: Loc;
  confidence: number | null;
  method: "demo" | "device";
  /** True when an uploaded photo was recognised as one of the demo photos. */
  demoMatch?: boolean;
  detected: Loc;
  why: Loc;
  next: Loc;
  requiresConfirmation: boolean;
}

/* ------------------------------------------------------------------ */
/*  Demo farms                                                         */
/* ------------------------------------------------------------------ */

export const FARMS: Record<FarmId, Farm> = {
  nyamata: {
    id: "nyamata",
    name: p("Nyamata Farm", "Isambu y'i Nyamata"),
    sector: p("Nyamata, Bugesera", "Nyamata, Bugesera"),
    district: p("Bugesera District", "Akarere ka Bugesera"),
    areaHa: 0.4,
    crop: p("Maize & beans", "Ibigori n'ibishyimbo"),
    cropNoun: p("maize", "ibigori"),
    stage: p("Maize at knee height", "Ibigori bigeze ku rvi"),
    soilType: fromKey("soilTypeValue"),
    sensor: { moisture: 28, ph: 5.2, tempC: 27, humidity: 46, lastSyncMin: 8, batteryPct: 86, deviceId: "AF-ESP32-01" },
    targetMoisture: [35, 55],
    phTarget: [5.8, 6.8],
    npk: { n: 0.09, p: 7, k: 0.18, levels: { n: "low", p: "low", k: "medium" }, testedDaysAgo: 6 },
    rain: { chance24: 15, mm24: 0.4, chance48: 25, mm48: 0.8 },
    forecast: [
      { cond: "partly", hi: 29, lo: 17, chance: 15, mm: 0.4 },
      { cond: "sun", hi: 31, lo: 18, chance: 5, mm: 0 },
      { cond: "partly", hi: 30, lo: 18, chance: 20, mm: 0.2 },
      { cond: "rain", hi: 27, lo: 17, chance: 65, mm: 3.2 },
    ],
    trend: [47, 44, 41, 38, 33, 30, 28],
    limeEstimate: p(
      "For a sandy loam soil like this demo farm, an agronomist might suggest about 1–2 tonnes of agricultural lime per hectare to raise pH from 5.2 towards 6.0. The exact amount needs a lime requirement test.",
      "Ku butaka bw'umucanga nk'ubu bw'urugero, inzobere mu buhinzi yashobora kugira ngo ushyire hafi toni 1–2 z'amakoro kuri hegitari kugira ngo pH izamuke ikuve kuri 5.2 igere kuri 6.0. Ingano nyayo isaba isuzuma ry'amakoro."
    ),
    fertRateKgHa: 200,
  },
  rweru: {
    id: "rweru",
    name: p("Rweru Valley Farm", "Isambu y'ikibaya cya Rweru"),
    sector: p("Rweru, Bugesera", "Rweru, Bugesera"),
    district: p("Bugesera District", "Akarere ka Bugesera"),
    areaHa: 0.3,
    crop: p("Beans", "Ibishyimbo"),
    cropNoun: p("beans", "ibishyimbo"),
    stage: p("Young bean plants", "Ibishyimbo bito bikiri gukura"),
    soilType: fromKey("soilTypeValue"),
    sensor: { moisture: 36, ph: 6.4, tempC: 22, humidity: 78, lastSyncMin: 11, batteryPct: 74, deviceId: "AF-ESP32-02" },
    targetMoisture: [40, 60],
    phTarget: [5.8, 6.8],
    npk: { n: 0.14, p: 11, k: 0.3, levels: { n: "medium", p: "medium", k: "good" }, testedDaysAgo: 10 },
    rain: { chance24: 85, mm24: 14.2, chance48: 90, mm48: 19 },
    forecast: [
      { cond: "rain", hi: 24, lo: 17, chance: 85, mm: 14.2 },
      { cond: "rain", hi: 24, lo: 17, chance: 70, mm: 5.5 },
      { cond: "partly", hi: 26, lo: 17, chance: 35, mm: 0.8 },
      { cond: "sun", hi: 27, lo: 16, chance: 15, mm: 0 },
    ],
    trend: [52, 50, 48, 45, 42, 39, 36],
    fertRateKgHa: 150,
  },
};

export const FARM_IDS: FarmId[] = ["nyamata", "rweru"];

/* ------------------------------------------------------------------ */
/*  Formatting helpers                                                 */
/* ------------------------------------------------------------------ */

export const fmtPh = (ph: number): string => ph.toFixed(1);
export const fmtMoisture = (m: number): string => String(Math.round(m));
export const fmtMm = (mm: number): string => (Number.isInteger(mm) ? String(mm) : mm.toFixed(1));
export const fmtArea = (ha: number): string => (Number.isInteger(ha) ? String(ha) : ha.toFixed(1));

export const LEVEL_LABEL: Record<Level, Loc> = {
  low: fromKey("levelLow"),
  medium: fromKey("levelMedium"),
  good: fromKey("levelGood"),
};

/* ------------------------------------------------------------------ */
/*  ？ Irrigation engine                                                */
/* ------------------------------------------------------------------ */

export interface IrrigationPlan {
  status: PlanStatus;
  headline: Loc;
  summary: Loc;
  why: Loc[];
  amountMm: number;
  amountText: Loc;
  timing: Loc;
  nextCheck: Loc;
}

const moistureBullet = (_farm: Farm | null, m: number, min: number, max: number, below: boolean): Loc =>
  fillLoc(
    p(
      below
        ? "Soil moisture is {m}%, below the healthy range of {min}–{max}%."
        : "Soil moisture is {m}%, inside the healthy range of {min}–{max}%.",
      below
        ? "Amazi mu butaka ni {m}%, munsi y'urwego rwiza rwa {min}–{max}%."
        : "Amazi mu butaka ni {m}%, mu rwego rwiza rwa {min}–{max}%."
    ),
    { m: fmtMoisture(m), min, max }
  );

export function evaluateIrrigation(farm: Farm): IrrigationPlan {
  const [min, max] = farm.targetMoisture;
  const m = farm.sensor.moisture;
  const r = farm.rain;

  if (m < min) {
    if (r.chance24 >= 50 && r.mm24 >= 5) {
      return {
        status: "wait",
        headline: p("Rain is coming. You can wait.", "Imvura iri kuza. Ushobora gutegereza."),
        summary: fillLoc(
          p(
            "Soil moisture is {m}%, a little below the healthy range ({min}–{max}%). But rain is expected in the next 24 hours ({chance}% chance, about {mm} mm).",
            "Amazi mu butaka ni {m}%, make gato kurenza urwego rwiza ({min}–{max}%). Ariko imvura iteganyijwe mu masaha 24 ari imbere ({chance}% by'amahirwe, hafi {mm} mm)."
          ),
          { m: fmtMoisture(m), min, max, chance: r.chance24, mm: fmtMm(r.mm24) }
        ),
        why: [
          moistureBullet(farm, m, min, max, true),
          fillLoc(
            p(
              "Rain is likely: {chance}% chance and about {mm} mm in the next 24 hours.",
              "Imvura irashoboka: {chance}% by'amahirwe na hafi {mm} mm mu masaha 24 ari imbere."
            ),
            { chance: r.chance24, mm: fmtMm(r.mm24) }
          ),
          p(
            "Waiting now can save water, and your crop will get rain soon.",
            "Gutegereza ubu bishobora kuzigama amazi, kandi igihingwa cyawe kizahita kibona imvura."
          ),
        ],
        amountMm: 0,
        amountText: p("No water needed now. Check again after the rain.", "Nta mazi akenewe ubu. Ongera ugenzure nyuma y'imvura."),
        timing: p("Wait, and check the soil after the rain.", "Tegereza, hanyuma ugenzure ubutaka nyuma y'imvura."),
        nextCheck: p("Check the soil again after the rain.", "Ongera ugenzure ubutaka nyuma y'imvura."),
      };
    }
    const mm = clamp(Math.round((min - m) * 0.9), 4, 8);
    const litres = mm * 10;
    return {
      status: "water-now",
      headline: p("Your crops need water today.", "Ibihingwa byawe bikeneye amazi uyu munsi."),
      summary: fillLoc(
        p(
          "Soil moisture is {m}%. That is below the healthy range ({min}–{max}%). Little rain is expected in the next 24 hours ({chance}% chance, {mm} mm).",
          "Amazi mu butaka ni {m}%. Ni munsi y'urwego rwiza ({min}–{max}%). Mu masaha 24 ari imbere ntakwizwa ry'imvura nyinshi ({chance}% by'amahirwe, {mm} mm)."
        ),
        { m: fmtMoisture(m), min, max, chance: r.chance24, mm: fmtMm(r.mm24) }
      ),
      why: [
        moistureBullet(farm, m, min, max, true),
        fillLoc(
          p(
            "Only a {chance}% chance of rain in the next 24 hours ({mm} mm expected).",
            "Hari amahirwe gake cyane y'imvura mu masaha 24 ari imbere ({chance}%, {mm} mm biteganyijwe)."
          ),
          { chance: r.chance24, mm: fmtMm(r.mm24) }
        ),
        p(
          `The ${farm.cropNoun.en} needs steady moisture while it is growing.`,
          `Igihingwa cy'${farm.cropNoun.rw} kikeneye amazi ahagije mu gihe gikura.`
        ),
      ],
      amountMm: mm,
      amountText: fillLoc(
        p(
          "Give about {mm} mm of water — roughly {litres} litres on a 10 m² bed.",
          "Tanga amazi angana na {mm} mm — hafi litiro {litres} ku butaka bwa metero kare 10."
        ),
        { mm, litres }
      ),
      timing: p(
        "Early morning or late afternoon, so less water evaporates.",
        "Mu gitondo kare cyangwa nyuma ya saa sita, kugira ngo amazi atazajya yuma vuba."
      ),
      nextCheck: p(
        "Check the soil again tomorrow morning. If it is still dry, repeat.",
        "Ongera ugenzure ubutaka ejo mu gitondo. Niba buracyumye, wongere uvomere."
      ),
    };
  }

  const rainSoon = r.chance24 >= 50 && r.mm24 >= 5;
  return {
    status: "skip",
    headline: p("Your soil has enough water today.", "Ubutaka bwawe bufite amazi ahagije uyu munsi."),
    summary: rainSoon
      ? fillLoc(
          p(
            "Soil moisture is {m}%, inside the healthy range ({min}–{max}%). Rain is also likely in the next 24 hours ({chance}% chance, about {mm} mm).",
            "Amazi mu butaka ni {m}%, ari mu rwego rwiza ({min}–{max}%). Imvura nayo irashoboka mu masaha 24 ari imbere ({chance}% by'amahirwe, hafi {mm} mm)."
          ),
          { m: fmtMoisture(m), min, max, chance: r.chance24, mm: fmtMm(r.mm24) }
        )
      : fillLoc(
          p(
            "Soil moisture is {m}%, inside the healthy range ({min}–{max}%). No useful rain is expected in the next 24 hours, but the soil does not need water yet.",
            "Amazi mu butaka ni {m}%, ari mu rwego rwiza ({min}–{max}%). Nta mvura y'ingirakamaro iteganyijwe mu masaha 24, ariko ubutaka ntiburakeneye amazi ubu."
          ),
          { m: fmtMoisture(m), min, max }
        ),
    why: [
      moistureBullet(farm, m, min, max, false),
      rainSoon
        ? fillLoc(
            p(
              "Rain is likely in the next 24 hours: {chance}% chance, about {mm} mm.",
              "Imvura irashoboka mu masaha 24 ari imbere: {chance}% by'amahirwe, hafi {mm} mm."
            ),
            { chance: r.chance24, mm: fmtMm(r.mm24) }
          )
        : p("No useful rain is expected in the next 24 hours.", "Nta mvura y'ingirakamaro iteganyijwe mu masaha 24 ari imbere."),
      p(
        "Watering now would be extra. Extra water can wash nutrients away.",
        "Kuvomera ubu byaba ari byinshi. Amazi menshi ashobora kujyana intungamubiri."
      ),
    ],
    amountMm: 0,
    amountText: p("No water needed today.", "Nta mazi akenewe uyu munsi."),
    timing: p("Skip watering today.", "Reka kuvomera uyu munsi."),
    nextCheck: p("Check the soil again tomorrow morning before watering.", "Ongera ugenzure ubutaka ejo mu gitondo mbere yo kuvomera."),
  };
}

export interface ChoiceNote {
  text: Loc;
  tone: Tone;
  matches: boolean;
}

/** The option a farmer would tap to follow the recommendation. */
export const recommendedChoice = (plan: IrrigationPlan): Choice =>
  plan.status === "water-now" ? "water" : plan.status;

export function choiceNote(farm: Farm, plan: IrrigationPlan, choice: Choice): ChoiceNote {
  const m = fmtMoisture(farm.sensor.moisture);
  if (choice === recommendedChoice(plan)) {
    const tone: Tone = plan.status === "water-now" ? "action" : plan.status === "wait" ? "attention" : "healthy";
    return { text: plan.summary, tone, matches: true };
  }
  if (choice === "water") {
    return {
      text: p(
        "You chose to water today even though your soil has enough moisture or rain is coming. Use less water, and check the soil afterwards so it does not become too wet.",
        "Wahisemo kuvomera uyu munsi nubwo ubutaka bufite amazi ahagije cyangwa imvura iri kuza. Koresha amazi make, hanyuma ugenzure ubutaka nyuma kugira ngo ntibuzure."
      ),
      tone: "attention",
      matches: false,
    };
  }
  if (choice === "wait") {
    return {
      text: p(
        "You chose to wait. Check the soil again tomorrow morning. If it is still dry, water your crop.",
        "Wahisemo gutegereza. Ongera ugenzure ubutaka ejo mu gitondo. Niba buracyumye, vomera igihingwa cyawe."
      ),
      tone: "attention",
      matches: false,
    };
  }
  return {
    text: fillLoc(
      p(
        "You chose to skip watering. Soil moisture is {m}%, below the healthy range. Check the soil again tomorrow and be ready to water if there is still no rain.",
        "Wahisemo kureka kuvomera. Amazi mu butaka ni {m}%, munsi y'urwego rwiza. Ongera ugenzure ubutaka ejo kandi witegure kuvomera niba imvura itaraza."
      ),
      { m }
    ),
    tone: "attention",
    matches: false,
  };
}

export const CHOICE_TITLE: Record<Choice, Loc> = {
  water: p("You chose to water now", "Wahisemo kuvomera nonaha"),
  wait: p("You chose to wait", "Wahisemo gutegereza"),
  skip: p("You chose to skip irrigation", "Wahisemo kureka kuvomera ubu"),
};

/* ------------------------------------------------------------------ */
/*  Soil, pH & fertilizer engine (pH is always checked first)          */
/* ------------------------------------------------------------------ */

export interface SoilAssessment {
  ph: number;
  needsLime: boolean;
  phCondition: Loc;
  phTone: Tone;
  healthLabel: Loc;
  healthTone: Tone;
  meaning: Loc;
  deduction: number;
  inRange: boolean;
}

export function assessSoil(farm: Farm, limeApplied: boolean): SoilAssessment {
  const ph = farm.sensor.ph;
  const [lo, hi] = farm.phTarget;
  const needsLime = ph < lo - 0.3;

  let phCondition: Loc = fromKey("phCondGood");
  let phTone: Tone = "healthy";
  if (ph < lo - 0.3) {
    phCondition = fromKey("phCondTooAcidic");
    phTone = "action";
  } else if (ph < lo) {
    phCondition = fromKey("phCondSlightlyAcidic");
    phTone = "attention";
  } else if (ph > hi) {
    phCondition = fromKey("phCondAlkaline");
    phTone = "attention";
  }

  const inRange = ph >= lo && ph <= hi;
  let healthLabel: Loc = fromKey("healthy");
  let healthTone: Tone = "healthy";
  let meaning: Loc = fromKey("soilMsgGood");
  let deduction = 0;

  if (!inRange) {
    if (needsLime) {
      if (limeApplied) {
        healthLabel = fromKey("needsAttention");
        healthTone = "attention";
        meaning = fromKey("soilMsgManaged");
        deduction = 10;
      } else {
        healthLabel = fromKey("actionRecommended");
        healthTone = "action";
        meaning = fromKey("soilMsgTooAcidic");
        deduction = 24;
      }
    } else {
      healthLabel = fromKey("needsAttention");
      healthTone = "attention";
      meaning = ph > hi ? fromKey("soilMsgAlkaline") : fromKey("soilMsgTooAcidic");
      deduction = 8;
    }
  }

  return { ph, needsLime, phCondition, phTone, healthLabel, healthTone, meaning, deduction, inRange };
}

export interface FertilizerAdvice {
  locked: boolean;
  basis: "ph" | "lime";
  product?: Loc;
  dose?: Loc;
  timing?: Loc;
  why?: Loc;
  note?: Loc;
}

/**
 * Fertilizer is only ever described after the pH step:
 *  - acidic soil that has no lime record  -> locked (no product shown)
 *  - pH in range                          -> unlocked, based on pH
 *  - lime recorded                        -> unlocked, based on the lime record
 */
export function getFertilizer(farm: Farm, limeApplied: boolean): FertilizerAdvice {
  const soil = assessSoil(farm, limeApplied);
  const locked = soil.needsLime && !limeApplied;
  if (locked) return { locked: true, basis: "lime" };

  const kg = Math.round(farm.fertRateKgHa * farm.areaHa);
  const rate = farm.fertRateKgHa;
  const area = fmtArea(farm.areaHa);
  const dose = fillLoc(
    p(
      "{rate} kg per hectare — about {kg} kg for your {area} ha farm.",
      "kg {rate} kuri hegitari — hafi kg {kg} kuri sambu yawe ya hegitari {area}."
    ),
    { rate, kg, area }
  );
  const product = p("NPK 17-17-17", "NPK 17-17-17");
  const basis: "ph" | "lime" = soil.inRange ? "ph" : "lime";

  if (farm.id === "nyamata") {
    return {
      locked: false,
      basis,
      product,
      dose,
      timing: p(
        "At planting — after lime has been worked into the soil and 2–3 weeks have passed. Confirm the pH has risen before you apply it.",
        "Mu gihe cyo gutera — nyuma y'uko amakoro yinjijwe mu butaka hashize ibyumweru 2–3. Emeza ko pH yazamutse mbere yo kuyashyira."
      ),
      why: p(
        "Maize needs phosphorus at planting to build strong roots. Your demo soil test shows low phosphorus, so this balanced fertilizer helps fill that gap once the acidity is corrected.",
        "Ibigori bikeneye fosifore igihe biterwa kugira ngo bishyire imizi ikomeye. Isuzuma ry'ubutaka ry'urugero ryerekana ko fosifore ari nkeya, ubu buryo bw'ifumbire bunganyije buzafasha nyuma y'uko ubukaze bwavuwe."
      ),
      note: p(
        "Later, only if an agronomist advises it, urea can be split into two top-dressing doses when the maize is knee-high. Do not add urea before the pH is corrected.",
        "Nyuma yaho, gusa iyo inzobere mu buhinzi ibyifuza, urea ishobora kugabanywamo kabiri igihe ibigori bigeze ku rvi. Ntukongere urea mbere y'uko pH ikemurwa."
      ),
    };
  }

  return {
    locked: false,
    basis,
    product,
    dose,
    timing: p(
      "At planting. Put it in the planting hole, cover it lightly with soil, then place the seed so it does not touch the fertilizer.",
      "Mu gihe cyo gutera. Yishyire mu mwobo w'itera, uhekeho ubutaka buke, hanyuma ushyire imbuto kugira ngo itakora ifumbire."
    ),
    why: p(
      "Beans make their own nitrogen. A balanced NPK gives them phosphorus and potassium for strong roots and good pods. Extra urea is not needed now.",
      "Ibishyimbo bikora azote yabyo. NPK ibunganyije ibaha fosifore na potasiyumu ku mizi ikomeye n'ibishyimbo byiza. Urea yongera ntiyakenewe ubu."
    ),
    note: p(
      "If the leaves look pale, ask an agronomist before adding urea.",
      "Niba amababi asa nk'ahindutse ibara, baza inzobere mu buhinzi mbere yo kongeramo urea."
    ),
  };
}

/* ------------------------------------------------------------------ */
/*  Alerts, health & home advice                                       */
/* ------------------------------------------------------------------ */

export function getAlerts(farm: Farm, rt: FarmRuntime): AlertItem[] {
  const alerts: AlertItem[] = [];
  const plan = evaluateIrrigation(farm);

  if (plan.status === "water-now") {
    alerts.push({
      id: "water",
      tone: "action",
      icon: "water",
      title: fromKey("alertWaterTitle"),
      body: fillLoc(fromKey("alertWaterBody"), { m: fmtMoisture(farm.sensor.moisture) }),
      action: fromKey("alertWaterAction"),
      href: "farm?tab=irrigation",
    });
  }

  if (farm.sensor.ph < farm.phTarget[0] - 0.3 && !rt.limeApplied) {
    alerts.push({
      id: "lime",
      tone: "action",
      icon: "lime",
      title: fromKey("alertLimeTitle"),
      body: fillLoc(STR.alertLimeBody, { ph: fmtPh(farm.sensor.ph) }),
      action: fromKey("alertLimeAction"),
      href: "farm?tab=soil",
    });
  }

  const pending = rt.activity.some((a) => a.type === "report" && a.requiresConfirmation && !a.reviewRequested);
  if (pending) {
    alerts.push({
      id: "review",
      tone: "attention",
      icon: "review",
      title: fromKey("alertReviewTitle"),
      body: fromKey("alertReviewBody"),
      action: fromKey("alertReviewAction"),
      href: "farm?tab=crop",
    });
  }
  return alerts;
}

export interface FarmHealth {
  score: number;
  status: HealthStatus;
  label: Loc;
  message: Loc;
  actionCount: number;
  subs: { water: Tone; soil: Tone; crop: Tone };
}

export function getFarmHealth(farm: Farm, rt: FarmRuntime): FarmHealth {
  const plan = evaluateIrrigation(farm);
  const soil = assessSoil(farm, rt.limeApplied);
  const alerts = getAlerts(farm, rt);
  let score = 100;
  let water: Tone = "healthy";
  if (plan.status === "water-now") {
    score -= 26;
    water = "action";
  } else if (plan.status === "wait") {
    score -= 8;
    water = "attention";
  }
  score -= soil.deduction;
  const pendingReports = rt.activity.filter((a) => a.type === "report" && a.requiresConfirmation && !a.reviewRequested).length;
  score -= Math.min(16, pendingReports * 8);
  score = clamp(Math.round(score), 18, 100);

  const status: HealthStatus = score >= 75 ? "healthy" : score >= 50 ? "attention" : "action";
  const label = status === "healthy" ? fromKey("healthy") : status === "attention" ? fromKey("needsAttention") : fromKey("actionRecommended");
  const message =
    status === "healthy" ? fromKey("farmHealthMsgHealthy") : status === "attention" ? fromKey("farmHealthMsgAttention") : fromKey("farmHealthMsgAction");
  return {
    score,
    status,
    label,
    message,
    actionCount: alerts.length,
    subs: { water, soil: soil.healthTone, crop: pendingReports > 0 ? "attention" : "healthy" },
  };
}

export function getHomeAdvice(farm: Farm, limeAlert: boolean): { primary: Loc; extra: Loc | null } {
  const plan = evaluateIrrigation(farm);
  let primary: Loc;
  if (plan.status === "water-now") {
    // Each language uses its own crop noun inside the same sentence.
    primary = {
      en: fill(STR.homeAdviceWater.en, { crop: farm.cropNoun.en }),
      rw: fill(STR.homeAdviceWater.rw, { crop: farm.cropNoun.rw }),
    };
  } else if (plan.status === "wait") {
    primary = fillLoc(fromKey("homeAdviceWait"), { mm: fmtMm(farm.rain.mm24) });
  } else {
    primary = fromKey("homeAdviceSkip");
  }
  return { primary, extra: limeAlert ? fromKey("homeAdviceLime") : null };
}

export function nextRain(farm: Farm): { dayOffset: number; mm: number } | null {
  for (let i = 0; i < farm.forecast.length; i++) {
    if (farm.forecast[i].mm >= 1) return { dayOffset: i, mm: farm.forecast[i].mm };
  }
  return null;
}

/* ------------------------------------------------------------------ */
/*  Crop health fixtures (demo photos)                                 */
/* ------------------------------------------------------------------ */

export const RESULT_TITLES: Record<CropCategory, Loc> = {
  healthy: p("Healthy crop", "Igihingwa kizima"),
  pest: p("Possible pest problem", "Hashobora kuba udukoko twangiza"),
  disease: p("Possible disease", "Hashobora kuba indwara"),
  stress: p("Possible environmental stress", "Ibibazo by'ibidukikije"),
  unclear: p("Could not assess this photo", "Ntitwashoboye gusuzuma iyi foto"),
};

export const SAMPLE_RESULTS: Record<SampleKey, CropResult> = {
  pest: {
    category: "pest",
    title: RESULT_TITLES.pest,
    confidence: 82,
    method: "demo",
    detected: p(
      "Small holes and chewed patches on the leaf, with what looks like a caterpillar near one hole.",
      "Utwobo duto n'uduce twariwe ku kibabi, hamwe n'icyo risa n'igikoko (caterpillar) hafi y'umwobo."
    ),
    why: p(
      "Leaf-eating pests reduce the green area that catches sunlight. Young maize loses vigour quickly when many leaves are damaged.",
      "Udukoko rurya amababi rugabanya ubuso bw'icyatsi bufata urumuri. Ibigori bikiri bito bishobora gucogora vuba iyo amababi menshi yangijwe."
    ),
    next: p(
      "Check 5 plants in different places in the field. Pick off any caterpillars you find, and ask an agronomist to confirm before buying any pesticide.",
      "Reba ibihingwa 5 ahantu hatandukanye mu murima. Kuraho ibikoko (caterpillars) ubona, kandi ubaze inzobere mu buhinzi yemeze mbere yo kugura umuti w'udukoko."
    ),
    requiresConfirmation: true,
  },
  healthy: {
    category: "healthy",
    title: RESULT_TITLES.healthy,
    confidence: 88,
    method: "demo",
    detected: p(
      "Even green colour, with no clear spots, holes or yellowing.",
      "Ibara ry'icyatsi risinga, nta madoa, utwobo cyangwa umuhondo bigaragara."
    ),
    why: p(
      "Leaves look able to make food for the plant, so the crop can keep growing well.",
      "Amababi asa nk'ashobora gukora ibyo igihingwa kikeneye, ni ko igihingwa gishobora gukomeza gukura neza."
    ),
    next: p(
      "Keep checking the field twice a week, especially under the leaves. If something worries you, ask an agronomist.",
      "Komeza ugenzure umurima kabiri mu cyumweru, cyane cyane munsi y'amababi. Niba hari ikintu kuguteye impungenge, baza inzobere mu buhinzi."
    ),
    requiresConfirmation: false,
  },
  disease: {
    category: "disease",
    title: RESULT_TITLES.disease,
    confidence: 76,
    method: "demo",
    detected: p(
      "Long pale yellow and brown streaks along the leaf blade.",
      "Imirongo miremire y'umuhondo n'ikijuju ku kibabi."
    ),
    why: p(
      "Streak-like damage can spread from plant to plant and reduces the green area that makes food.",
      "Ibyangiritse bimeze nk'imirongo bishobora gukwira mu bihingwa bikindi kandi bigabanya ubuso bw'icyatsi bukora ibyo igihingwa kikeneye."
    ),
    next: p(
      "Remove badly affected leaves and take them away from the field. Avoid walking through wet plants, and ask an agronomist to confirm the cause before spraying anything.",
      "Kuraho amababi yangijwe cyane uyajyane kure y'umurima. Irinde kunyura mu bihingwa bitose, kandi ubaze inzobere mu buhinzi yemeze icyabiteye mbere yo kuhaha umuti."
    ),
    requiresConfirmation: true,
  },
  stress: {
    category: "stress",
    title: RESULT_TITLES.stress,
    confidence: 71,
    method: "demo",
    detected: p(
      "Curled leaves with yellow-brown tips, and cracked dry soil.",
      "Amababi yizingiye n'uturembo tw'umuhondo n'ikijuju, n'ubutaka bwacitse bwumye."
    ),
    why: p(
      "When the soil is too dry and the sun is strong, plants curl their leaves and growth slows.",
      "Iyo ubutaka bwumye cyane n'izuba rikaze, ibihingwa bizinga amababi bicogora."
    ),
    next: p(
      "Check the soil moisture below the surface and follow your irrigation advice. Add mulch if you can, to keep the soil cool and moist. Ask an agronomist if the leaves do not recover after watering.",
      "Reba amazi mu butaka munsi y'ubuso, hanyuma ukurikize inama zo kuvomera. Ongeraho ibyatsi byumye niba ushobora, kugira ngo ubutaka butagurumana kandi ntibwume vuba. Baza inzobere mu buhinzi niba amababi atazakira nyuma yo kuvomera."
    ),
    requiresConfirmation: true,
  },
};

/* ------------------------------------------------------------------ */
/*  Seeded farm histories (timestamps are relative to first launch)    */
/* ------------------------------------------------------------------ */

export function buildInitialRuntime(now: number): Record<FarmId, FarmRuntime> {
  const h = 3600000;
  const d = 86400000;
  const recorded = p("Recorded", "Byanditswe");

  const nyamata: ActivityItem[] = [
    {
      id: "seed-ny-1",
      ts: now - 3 * h,
      kind: "irrigation",
      type: "recommendation",
      title: p("Water your maize today", "Vomera ibigori uyu munsi"),
      body: p(
        "Soil moisture is low and no useful rain is expected. Give about 6 mm, early in the morning or late in the afternoon.",
        "Amazi mu butaka ni make kandi nta mvura y'ingirakamaro iteganyijwe. Tanga hafi 6 mm, mu gitondo kare cyangwa nimugoroba."
      ),
      done: false,
    },
    {
      id: "seed-ny-2",
      ts: now - 1 * d - 2 * h,
      kind: "soil",
      type: "recommendation",
      title: p("Ask an agronomist how much lime your soil needs", "Baza inzobere mu buhinzi ingano y'amakoro ubutaka bwawe bukeneye"),
      body: p("Your soil pH is 5.2. Lime first, fertilizer later.", "pH y'ubutaka wawe ni 5.2. Banza amakoro, ifumbire nyuma."),
      done: false,
    },
    {
      id: "seed-ny-3",
      ts: now - 2 * d - 3 * h,
      kind: "irrigation",
      type: "decision",
      title: p("You chose to wait", "Wahisemo gutegereza"),
      body: p(
        "You waited for rain and checked the soil again the next morning.",
        "Wategereje imvura, hanyuma ugenzura ubutaka ejo mu gitondo."
      ),
      tone: "info",
      status: recorded,
    },
    {
      id: "seed-ny-4",
      ts: now - 2 * d - 6 * h,
      kind: "crop",
      type: "report",
      title: RESULT_TITLES.pest,
      body: SAMPLE_RESULTS.pest.detected,
      tone: "attention",
      status: p("Needs confirmation", "Bisaba kwemezwa"),
      confidence: 82,
      sampleKey: "pest",
      category: "pest",
      requiresConfirmation: true,
      reviewRequested: false,
    },
    {
      id: "seed-ny-5",
      ts: now - 6 * d,
      kind: "soil",
      type: "record",
      title: p("Soil test recorded", "Isuzuma ry'ubutaka ryanditswe"),
      body: p(
        "Demo soil test: pH 5.2, low phosphorus and potassium, low nitrogen.",
        "Isuzuma ry'ubutaka ry'urugero: pH 5.2, fosifore na potasiyumu bike, azote nkeya."
      ),
      tone: "info",
      status: recorded,
    },
    {
      id: "seed-ny-6",
      ts: now - 7 * d,
      kind: "irrigation",
      type: "recommendation",
      title: p("Mulch around your young maize", "Shyira ibyatsi byumye hafi y'ibigori bikiri bito"),
      body: p(
        "Dry grass or leaves between the rows slow down water loss from the soil.",
        "Ibyatsi byumye cyangwa amababi hagati y'imirongo bigabanya amazi abura mu butaka."
      ),
      done: true,
    },
  ];

  const rweru: ActivityItem[] = [
    {
      id: "seed-rw-1",
      ts: now - 1 * h,
      kind: "irrigation",
      type: "recommendation",
      title: p("Wait for the rain before watering", "Tegereza imvura mbere yo kuvomera"),
      body: p(
        "Soil moisture is a little low, but 14 mm of rain is expected in the next 24 hours.",
        "Amazi mu butaka ni make gato, ariko 14 mm y'imvura iteganyijwe mu masaha 24 ari imbere."
      ),
      done: false,
    },
    {
      id: "seed-rw-2",
      ts: now - 2 * d - 1 * h,
      kind: "soil",
      type: "recommendation",
      title: p("Apply NPK 17-17-17 at planting", "Shyira NPK 17-17-17 mu gihe cyo gutera"),
      body: p(
        "Soil pH is 6.4 — in the healthy range. Use about 45 kg for your 0.3 ha farm.",
        "pH y'ubutaka ni 6.4 — iri mu rwego rwiza. Koresha hafi 45 kg kuri sambu yawe ya hegitari 0.3."
      ),
      done: true,
    },
    {
      id: "seed-rw-3",
      ts: now - 1 * d - 5 * h,
      kind: "irrigation",
      type: "decision",
      title: p("You chose to skip irrigation", "Wahisemo kureka kuvomera ubu"),
      body: p(
        "You decided to wait for rain and skipped watering the bean plot.",
        "Wahisemo gutegereza imvura kandi ntuvomera mu murima w'ibishyimbo."
      ),
      tone: "info",
      status: recorded,
    },
    {
      id: "seed-rw-4",
      ts: now - 4 * d,
      kind: "crop",
      type: "recommendation",
      title: p("Check your bean plants twice a week", "Reba ibishyimbo kabiri mu cyumweru"),
      body: p(
        "Look under the leaves for eggs, pests and yellowing.",
        "Reba munsi y'amababi niba hari amagi, udukoko cyangwa umuhondo."
      ),
      done: false,
    },
    {
      id: "seed-rw-5",
      ts: now - 4 * d - 2 * h,
      kind: "crop",
      type: "report",
      title: RESULT_TITLES.healthy,
      body: SAMPLE_RESULTS.healthy.detected,
      tone: "healthy",
      status: p("No confirmation needed", "Ntibisaba kwemezwa"),
      confidence: 88,
      sampleKey: "healthy",
      category: "healthy",
      requiresConfirmation: false,
      reviewRequested: false,
    },
    {
      id: "seed-rw-6",
      ts: now - 10 * d,
      kind: "soil",
      type: "record",
      title: p("Soil test recorded", "Isuzuma ry'ubutaka ryanditswe"),
      body: p(
        "Demo soil test: pH 6.4, medium nitrogen and phosphorus, adequate potassium.",
        "Isuzuma ry'ubutaka ry'urugero: pH 6.4, azote na fosifore biringaniye, potasiyumu ihagije."
      ),
      tone: "info",
      status: recorded,
    },
  ];

  return {
    nyamata: { activity: nyamata, limeApplied: false, todayChoice: null, readAlerts: [] },
    rweru: { activity: rweru, limeApplied: false, todayChoice: null, readAlerts: [] },
  };
}
