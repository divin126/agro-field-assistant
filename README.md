# Agro-field Assistant

**Grow smarter. Save water. Improve harvests.**

A premium, bilingual (English / Kinyarwanda) agricultural decision-support prototype for smallholder farmers in Rwanda. Built as a human-centred, mobile-first React application with a deep forest-green glassmorphism interface, custom 3D agricultural artwork, and a single connected farm data model.

> Interactive prototype. All readings, weather, pump behaviour and AI findings are simulated; no physical sensor, weather API, AI service or cloud backend is connected.

## Run it

```bash
npm install
npm run dev      # local development
npm run build    # production build → dist/index.html (single self-contained file)
npm run preview  # serve the production build
```

## The experience

| Route | What it does |
| --- | --- |
| `#/welcome` | Logo, 3D farm illustration, language selection (EN/RW, applied instantly) and entry. |
| `#/home` | Farm health score and status, interactive farm overview with floating sensor chips, five key readings, the AI Farm Assistant recommendation with read-aloud, and alerts only when action is needed. |
| `#/farm?tab=irrigation` | Today's irrigation reasoning, three farmer choices (Water now / Wait / Skip), 7-day moisture trend, 4-day weather and rain forecast, water-movement illustration and a clearly labelled **demo** pump timer. |
| `#/farm?tab=soil` | pH gauge, soil condition, NPK when available, a "check pH → lime first → then fertilize" path, and fertilizer guidance that stays **locked** on acidic soil until a lime application is recorded. |
| `#/farm?tab=crop` | Photo upload / camera capture / demo photos, image preview, simulated analysis, a cautious first-look result with confidence, next step and agronomist-confirmation flag, plus saved reports. |
| `#/advice` | Chronological activity feed with filters: alerts, recommendations you can mark as done, irrigation decisions, lime / soil records and crop reports. |
| `#/profile` | Farmer & farms, live language switch, read-aloud / vibration / larger-text settings, an honest "what is connected" list, planned integrations and demo reset. |

Bottom navigation on phones/tablets: **Home · Farm · AI Advice · Profile**. A glass rail replaces it on desktop. Both farms (Nyamata, acidic soil; Rweru Valley, balanced soil) can be switched from any page header.

## Try these flows

1. **Landing → Home**: choose *Kinyarwanda*, then *Get started*. Every screen and sheet switches language; the language control is always in the header.
2. **Water now**: Farm → Irrigation → *Water now* → *Start demo run (45 s)*. The pump is explicitly a simulation and finishes with a message that no watering happened and no readings changed.
3. **pH-first rule**: Farm → Soil. On Nyamata (pH 5.2) fertilizer is locked and no product is named. *Record lime application* → confirm → fertilizer guidance unlocks. Switch to Rweru (pH 6.4) to see fertilizer guidance unlocked from the start.
4. **Crop health**: pick *Chewed leaf* → *Analyze photo* → save the report → *Ask an agronomist*. Or upload one of the demo photos (e.g. `src/assets/opt/crop-stress.webp`) and see the demo-match explanation; any other photo returns "Could not assess this photo".
5. **Advice**: complete a recommendation, filter by category, and see irrigation choices, lime records and crop reports appear chronologically.
6. **Profile**: *Reset the demo* clears saved choices and returns to the welcome screen.

State persists in `localStorage` (farm choices, lime record, reports, reports already "done", language, settings, which alerts were read), so the demo survives a page refresh.

## Accessibility & inclusion

- Plain-language copy, written for spoken delivery, in both languages.
- Status is never colour alone: every state has a label and an icon (Healthy / Needs attention / Action recommended; Low / Medium / Adequate).
- Read-aloud uses the device's speech synthesis (Kinyarwanda needs an `rw` voice; the app says so clearly if one is missing).
- Optional vibration feedback on successful actions and when the demo run finishes.
- Larger-text setting (112.5% root size), focus-visible styles, skip link, 44–56px touch targets, semantic landmarks, `aria-pressed` / `aria-current` / `role="switch"` states.
- Dialogs: `role="dialog"`, `aria-modal`, focus moved into the sheet, Tab trapped, Escape closes, background scroll locked, focus restored.
- Charts expose text alternatives (`role="img"` with `aria-label`); progress indicators use `role="progressbar"`.
- Respects `prefers-reduced-motion`; tested at 320, 390, 820 and 1440 px with no horizontal overflow.

## Honest prototype boundaries

| Capability | Status in this prototype |
| --- | --- |
| Soil moisture, pH, temperature, humidity readings | Simulated demo data for two farms (`src/lib/data.ts`) |
| Weather forecast and rain | Simulated |
| Irrigation recommendations | Rule-based engine using the demo readings |
| Fertilizer guidance | Rule-based; gated by the pH-first rule |
| Pump / valve control | Simulation only (45 s timer, never persisted) |
| Leaf photo analysis | No trained model. An on-device check compares a 12×12 colour thumbnail with the four demo photos; a clear match returns that demo finding labelled as a demo match, anything else returns "cannot assess". Nothing is uploaded. |
| Speech | Device speech synthesis only; no audio is sent anywhere |
| SMS, cloud sync, agronomist consultation | Not connected; requests are only recorded locally |
| Drones | Not present; listed as a planned integration |

The Profile screen repeats this list for farmers and judges. Every irrigation sheet, crop finding and "asked an agronomist" sheet carries its own caveat.

## Architecture

```
index.html                 title, meta, inline SVG favicon
src/
  main.tsx                 React entry
  App.tsx                  provider + hash routing + screen switch
  index.css                theme tokens, bundled fonts, glass system, motion, a11y
  lib/
    i18n.ts                every string in English + Kinyarwanda; sentence builders
    data.ts                farms, readings, activity model, irrigation / soil / fertilizer / health engines, crop fixtures
    screen.ts              on-device photo check (thumbnail similarity)
    samples.ts             demo-photo map shared by picker and photo check
    store.tsx              React context: persisted state, actions, toasts, pump timer
    speech.ts              speech synthesis wrapper
    utils.ts               dates, hash router, voice helpers, vibration
  components/
    Shell.tsx              rail, headers, bottom nav, farm switcher, tabs, page intro, notification centre
    ui.tsx                 GlassCard, buttons, pills, icon badges, Logo, accessible Sheet / ConfirmSheet
    charts.tsx             TrendChart, MoistureMeter, PhScale, HealthRing, WaterFlow, WeatherGlyph
    Ambient.tsx            fixed layered forest backdrop
  screens/                 Welcome, Home, Irrigation, Soil, CropHealth, Advice, Profile
  assets/
    fonts/                 Latin-subset Fraunces (roman + italic) and Manrope (woff2)
    opt/                   7 WebP images generated for this project (hero, farm, water, leaf, 4 crop photos)
```

- **One source of truth.** `evaluateIrrigation`, `assessSoil`, `getFertilizer`, `getAlerts`, `getFarmHealth` and `getHomeAdvice` all read the same `Farm` record and per-farm runtime state, so the dashboard, irrigation, soil, advice and crop screens can never disagree.
- **Safe fertilizer rule.** `getFertilizer` returns `locked` for acidic soil without a lime record and callers never receive a product, dose or timing in that state.
- **No dependency for routing.** The hash router uses `hashchange`; screens are shareable (`#/farm?tab=soil`), onboarding is enforced on deep links, and browser back/forward work.
- **No dependency for visuals.** Glass surfaces, gauges and charts are hand-built; Lucide supplies icons. `vite-plugin-singlefile` inlines JS, CSS, fonts and images into one `dist/index.html`.
- **Local assets only.** No network calls or external fonts at runtime.

## Integration roadmap (prepared, not connected)

The UI reads through one `Farm` / runtime contract, so these can be added behind the existing screens without redesign:

1. **ESP32 nodes, soil moisture / pH sensors, NPK probes** — add a telemetry adapter that writes `Farm.sensor` and `Farm.npk` records (with `source: "device"` and a "live" badge) through Supabase/Firebase.
2. **Weather API** — replace `Farm.rain` and `Farm.forecast` with a scheduled edge function; the irrigation engine only consumes `chance24`, `mm24` and `forecast[]`.
3. **Cloud AI image analysis** — replace `screenLeafPhoto` with an upload to a trained model service; it already returns the `CropResult` shape (`category`, `confidence`, `detected`, `why`, `next`, `requiresConfirmation`), so the result panel and reports need no change.
4. **Firebase / Supabase** — swap the `localStorage` persistence in `store.tsx` for authenticated remote state; the reducer-style actions map directly to mutations.
5. **SMS / push notifications** — subscribe `getAlerts` output to a notification service; alerts already carry stable ids, tones and deep links.
6. **Agronomist consultation** — turn `requestReview` / the "recorded (demo)" sheets into real tickets with the photo, readings and farm context.
7. **Shared cooperative drones** — add a "drone scan" source on the activity timeline and a field-scoped `CropResult` from aerial imagery.

Design notes: the hero, farm, water, leaf and crop photos were generated for this project and are bundled locally; the palette, typography, glass and motion tokens live in `src/index.css` (`@theme` + component layers).
