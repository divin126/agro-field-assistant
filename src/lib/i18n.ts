export type Lang = "en" | "rw";
export type Loc = { en: string; rw: string };

const p = (en: string, rw: string): Loc => ({ en, rw });

/**
 * Every piece of interface copy lives here, in English and Kinyarwanda.
 * Values are written as short, spoken-language sentences for farmers.
 */
export const STR = {
  // ---------- Brand & global ----------
  appName: p("Agro-field Assistant", "Agro-field Assistant"),
  appTagline: p("Your intelligent farming companion.", "Incutu yawe y'ubuhinzi ifite ubwenge."),
  prototype: p("Prototype", "Igerageza"),
  demoData: p("Demo data", "Amakuru y'urugero"),
  skipToContent: p("Skip to main content", "Simbukira ku nkuru y'ibanze"),
  simulated: p("Simulated", "By'urugero"),
  close: p("Close", "Funga"),
  cancel: p("Cancel", "Reka"),
  cancel2: p("Not now", "Oya, ubu ntago"),
  today: p("Today", "Uyu munsi"),
  tomorrow: p("Tomorrow", "Ejo"),
  yesterday: p("Yesterday", "Ejo hashize"),

  // ---------- Navigation ----------
  navHome: p("Home", "Ahabanza"),
  navFarm: p("Farm", "Isambu"),
  navAdvice: p("AI Advice", "Inama za AI"),
  navProfile: p("Profile", "Umwirondoro"),

  // ---------- Status labels ----------
  healthy: p("Healthy", "Byiza"),
  needsAttention: p("Needs attention", "Bisaba kwitabwaho"),
  actionRecommended: p("Action recommended", "Igikorwa girasabwa"),
  recommendedForFarm: p("Recommended for your farm", "Byasabwe ku sambu yawe"),
  simulatedShort: p("Demo", "Urugero"),

  // ---------- Language ----------
  language: p("Language", "Ururimi"),
  switchLanguage: p("Change language", "Hindura ururimi"),
  langEn: p("English", "Icyongereza"),
  langRw: p("Kinyarwanda", "Ikinyarwanda"),
  langEnNative: p("English", "English"),
  langRwNative: p("Kinyarwanda", "Kinyarwanda"),
  chooseLanguage: p("Choose your language", "Hitamo ururimi"),
  languageChanged: p("Language changed", "Ururimi rwahinduwe"),

  // ---------- Notifications & alerts ----------
  notifications: p("Notifications", "Imenyesha"),
  notifBadge: p("{n} unread notifications", "Imenyesha {n} nshya"),
  markAllRead: p("Mark all as read", "Menyekanisha ko byose byasomwe"),
  noAlertsTitle: p("Nothing urgent today", "Nta kintu gihutirwa uyu munsi"),
  noAlertsBody: p("We will only alert you when something needs action.", "Tuzakumenyesha gusa iyo hari igikorwa gikenewe."),
  unread: p("Unread", "Ntirasomwa"),
  alertWaterTitle: p("Water your crops today", "Vomera ibihingwa uyu munsi"),
  alertWaterBody: p("Soil moisture is {m}%. No useful rain is expected in the next 24 hours.", "Amazi mu butaka ni {m}%. Nta mvura y'ingirakamaro iteganyijwe mu masaha 24 ari imbere."),
  alertLimeTitle: p("Check lime before fertilizer", "Banza urebe amakoro mbere y'ifumbire"),
  alertLimeBody: p("Your soil is too acidic (pH {ph}). Fertilizer will not work well until this is corrected.", "Ubutaka bwawe bukaze cyane (pH {ph}). Ifumbire ntizakora neza ubutaka butabanza kuvurwa."),
  alertReviewTitle: p("Agronomist review suggested", "Kubaza inzobere mu buhinzi byakugirira akamaro"),
  alertReviewBody: p("A crop photo needs expert confirmation before you act on it.", "Ifoto y'ibihingwa isaba ko inzobere mu buhinzi yemeza mbere yo gukora ku byo yerekana."),
  alertWaterAction: p("See irrigation plan", "Reba gahunda yo kuvomera"),
  alertLimeAction: p("Open soil advice", "Fungura inama z'ubutaka"),
  alertReviewAction: p("Open crop health", "Fungura ubuzima bw'ibihingwa"),

  // ---------- Farm switcher & farmer ----------
  viewingFarm: p("Farm you are viewing", "Isambu ureba"),
  switchFarmToast: p("Now viewing {farm}", "Ubu ureba {farm}"),
  demoFarmerName: p("Jean Bosco Niyonsenga", "Jean Bosco Niyonsenga"),
  farmerLabel: p("Farmer", "Umuhinzi"),
  demoFarmerRole: p("Smallholder farmer · Bugesera (demo)", "Umuhinzi muto · Bugesera (urugero)"),
  regionName: p("Bugesera District, Eastern Province", "Akarere ka Bugesera, Intara y'Iburasirazuba"),
  groupName: p("Bugesera Farmers' Group (demo)", "Itsinda ry'abahinzi ba Bugesera (urugero)"),
  demoAccountChip: p("Demo account", "Konti y'urugero"),

  // ---------- Welcome ----------
  welcomeEyebrow: p("Agricultural decision support · Rwanda", "Ubufasha mu byemezo by'ubuhinzi · U Rwanda"),
  welcomeH1a: p("Grow smarter.", "Tera imbere n'ubwenge."),
  welcomeH1b: p("Farm better.", "Ruhira neza."),
  welcomeLead: p("Your intelligent farming companion.", "Incutu yawe y'ubuhinzi ifite ubwenge."),
  welcomeBody: p(
    "Simple advice on water, soil and crop health — so every season brings a better harvest.",
    "Inama zoroshye ku butaka, amazi n'ibihingwa — kugira ngo buri gihembwe kizane umusaruro mwiza."
  ),
  welcomeCore: p("Grow smarter. Save water. Improve harvests.", "Tera imbere n'ubwenge. Bungabunga amazi. Ongera umusaruro."),
  getStarted: p("Get started", "Tangira"),
  noAccount: p("No account needed. Works in your language.", "Nta konti ikenewe. Ikora mu rurimi rwawe."),
  welcomeNote: p(
    "Interactive prototype · Readings, weather and AI results are simulated.",
    "Igerageza rikoreshwa · Ibisomwa, ikirere n'ibisubizo bya AI ni iby'urugero."
  ),
  builtFor: p("Built for Rwanda's smallholder farmers", "Yakorewe abahinzi bato b'u Rwanda"),
  heroAltWelcome: p(
    "A green Rwandan farm with maize, beans and a smart soil sensor.",
    "Isambu y'icyatsi mu Rwanda irimo ibigori, ibishyimbo n'igikoresho gipima ubutaka."
  ),
  welcomeChipMoisture: p("Soil moisture", "Amazi mu butaka"),
  welcomeChipAdvice: p("Watering advice ready", "Inama yo kuvomera yiteguye"),
  welcomeChipNote: p("Demo", "Urugero"),

  // ---------- Home ----------
  greetingMorning: p("Good morning, Farmer!", "Mwaramutse, Muhinzi!"),
  greetingAfternoon: p("Good afternoon, Farmer!", "Mwiriwe, Muhinzi!"),
  greetingEvening: p("Good evening, Farmer!", "Mwiriwe, Muhinzi!"),
  homeWeatherPartly: p("Partly cloudy", "Amatara n'ibicu bike"),
  homeWeatherRain: p("Rain expected", "Imvura iteganyijwe"),
  demoReadingsNote: p("Demo readings", "Ibisomwa by'urugero"),
  lastSync: p("Demo reading · {n} min ago", "Igisomwa cy'urugero · hashize iminota {n}"),
  demoDevice: p("Demo device {id}", "Igikoresho cy'urugero {id}"),
  farmHealth: p("Farm health", "Ubuzima bw'isambu"),
  farmHealthMsgHealthy: p("Your farm is in good shape today.", "Isambu yawe iri mu miterere myiza uyu munsi."),
  farmHealthMsgAttention: p("A few things need your attention.", "Hari ibintu bike bisaba ko ubitaho."),
  farmHealthMsgAction: p("Action today will protect your harvest.", "Igikorwa uyu munsi kizarinda umusaruro wawe."),
  careActions: p("{n} actions need you today", "Hari ibikorwa {n} bikwene uyu munsi"),
  careActionsOne: p("1 action needs you today", "Hari igikorwa 1 gikwene uyu munsi"),
  careNone: p("No urgent actions today", "Nta gikorwa gihutirwa uyu munsi"),
  heroFacts: p("{crop} · {area} ha · {sector}", "{crop} · hegitari {area} · {sector}"),
  heroAltFarm: p(
    "Illustration of your farm with crops, a water tank and a soil sensor.",
    "Ishusho y'isambu yawe irimo ibihingwa, ikigega cy'amazi n'igikoresho gipima ubutaka."
  ),
  sensorChipMoisture: p("Soil moisture", "Amazi mu butaka"),
  sensorChipPh: p("Soil pH", "pH y'ubutaka"),
  sensorStatusLow: p("Low", "Bike"),
  sensorStatusGood: p("Good", "Byiza"),
  heroHealthNote: p("Calculated from soil, water and crop reports in this demo.", "Bibarwa ku butaka, amazi na raporo z'ibihingwa muri uru rugero."),

  keyReadings: p("Key readings", "Ibisomwa by'ingenzi"),
  metricMoisture: p("Soil moisture", "Amazi mu butaka"),
  metricPh: p("Soil pH", "pH y'ubutaka"),
  metricTemp: p("Temperature", "Ubushyuhe"),
  metricHumidity: p("Humidity", "Ubuhehere"),
  metricRain: p("Rain forecast", "Imvura iteganyijwe"),
  targetRange: p("Healthy range {min}–{max}%", "Urwego rwiza {min}–{max}%"),
  belowRange: p("Below the healthy range", "Munsi y'urwego rwiza"),
  inRange: p("Inside the healthy range", "Mu rwego rwiza"),
  aboveRange: p("Above the healthy range", "Hejuru y'urwego rwiza"),
  airNowHigh: p("Air now · high {hi}°", "Hari ubu · ntarengwa {hi}°"),
  dryAir: p("Dry air — soil dries faster.", "Ikirere cyumye — ubutaka bwuma vuba."),
  humidAir: p("Humid air — less evaporation.", "Ikirere gifite ubuhehere — amazi ahinduka make."),
  chance24: p("Chance in the next 24 h", "Amahirwe mu masaha 24"),
  expectedMm: p("{mm} mm expected", "{mm} mm biteganyijwe"),
  nextRainToday: p("Rain is expected today", "Imvura iteganyijwe uyu munsi"),
  nextRainDays: p("Next rain in {n} days", "Imvura ikurikira mu minsi {n}"),
  nextRainTomorrow: p("Next rain tomorrow", "Imvura ikurikira ejo"),
  nextRainNone: p("No rain in the next 4 days", "Nta mvura mu minsi 4 iri imbere"),
  soilShortTooAcidic: p("Too acidic", "Bukaze cyane"),
  soilShortSlightlyAcidic: p("Slightly acidic", "Bukaze gato"),
  soilShortGood: p("In the healthy range", "Buri mu rwego rwiza"),
  soilShortAlkaline: p("Too alkaline", "Bufite pH ndende"),

  assistantTitle: p("AI Farm Assistant", "Incutu ya AI y'ubuhinzi"),
  alertsTitle: p("Today's alerts", "Iburira ry'uyu munsi"),
  basedOn: p("What this is based on", "Ibi bishingiye kuri"),
  basedMoisture: p("Soil moisture {m}% · demo sensor", "Amazi mu butaka {m}% · igikoresho cy'urugero"),
  basedRain: p("Rain {c}% in 24 h · {mm} mm expected", "Imvura {c}% mu masaha 24 · {mm} mm biteganyijwe"),
  basedPh: p("Soil pH {ph} · demo reading", "pH y'ubutaka {ph} · igisomwa cy'urugero"),
  aiDemoNote: p(
    "Simple rule-based demo advice. No external AI service is connected.",
    "Inama z'urugero zishingiye ku mategeko. Nta serivisi y'ubwenge buhangano (AI) yo hanze ihujwe."
  ),
  listen: p("Listen", "Umva"),
  stopListening: p("Stop", "Hagarika"),
  listenUnavailable: p("Voice is not available on this device.", "Ijwi ntiriboneka kuri iki gikoresho."),
  listenUnavailableRw: p(
    "A Kinyarwanda voice is not installed on this device. The advice is written on screen.",
    "Ijwi rya Kinyarwanda ntirashyirwaho kuri iki gikoresho. Inama zanditse ku rubuga."
  ),
  openIrrigation: p("Open irrigation plan", "Fungura gahunda yo kuvomera"),
  openSoilAdvice: p("Open soil advice", "Fungura inama z'ubutaka"),
  homeAdviceWater: p(
    "Your soil moisture is getting low, and rain is not expected soon. Water your {crop} today — early morning or late afternoon is best.",
    "Amazi mu butaka arimo kugabanuka, kandi imvura ntiteganyijwe vuba. Vomera {crop} uyu munsi — ni byiza mu gitondo kare cyangwa nimugoroba."
  ),
  homeAdviceWait: p(
    "Your soil is a little dry, but rain is expected soon ({mm} mm in the next 24 hours). You can wait before watering.",
    "Ubutaka bwawe bwumye gato, ariko imvura iri hafi ({mm} mm mu masaha 24 ari imbere). Ushobora gutegereza mbere yo kuvomera."
  ),
  homeAdviceSkip: p(
    "Your soil has enough moisture today. You do not need to water now.",
    "Ubutaka bwawe bufite amazi ahagije uyu munsi. Ntukeneye kuvomera ubu."
  ),
  homeAdviceLime: p(
    "Your soil is also too acidic. Check how much lime you need before adding fertilizer.",
    "Ubutaka bwawe kandi bukaze cyane. Banza urebe ingano y'amakoro ukeneye mbere yo kongeramo ifumbire."
  ),

  // ---------- Farm tabs ----------
  tabIrrigation: p("Irrigation", "Kuvomera"),
  tabSoil: p("Soil & fertilizer", "Ubutaka n'ifumbire"),
  tabCrop: p("Crop health", "Ubuzima bw'ibihingwa"),

  // ---------- Irrigation ----------
  irrTitle: p("Smart irrigation", "Kuvomera n'ubwenge"),
  irrLead: p("Water only when your crops need it most.", "Vomera gusa igihe ibihingwa bikeneye amazi cyane."),
  irrRecEyebrow: p("Today's recommendation", "Inama y'uyu munsi"),
  choiceTitle: p("What would you like to do?", "Ni iki wifuza gukora?"),
  choiceWater: p("Water now", "Vomera nonaha"),
  choiceWait: p("Wait", "Tegereza"),
  choiceSkip: p("Skip irrigation", "Reka kuvomera"),
  yourChoice: p("Your choice today", "Icyo wahisemo uyu munsi"),
  choiceMatches: p("This matches our recommendation.", "Bihura n'inama yacu."),
  choiceNotedToast: p("Your choice is recorded. You can change it any time.", "Icyo wahisemo cyanditswe. Ushobora kukihindura igihe cyose."),
  irrDetails: p("View irrigation details", "Reba amakuru yuzuye y'kuvomera"),
  irrTrendTitle: p("Soil moisture · last 7 days", "Amazi mu butaka · iminsi 7 ishize"),
  irrTrendSub: p("Demo readings", "Ibisomwa by'urugero"),
  chartAria: p(
    "Line chart of soil moisture over the last seven days, from {first}% to {last}%.",
    "Umurongo werekana amazi mu butaka mu minsi 7 ishize, kuva kuri {first}% kugera kuri {last}%."
  ),
  trendEarlier: p("6 days ago", "Hashize iminsi 6"),
  irrForecastTitle: p("Weather and rain", "Ikirere n'imvura"),
  expectedRain: p("Expected rain", "Imvura iteganyijwe"),
  rainChanceShort: p("{c}% chance", "{c}% amahirwe"),
  rainMmShort: p("{mm} mm", "{mm} mm"),
  flowTitle: p("How water moves through your farm", "Uko amazi agenda mu sambu yawe"),
  flowLegend: p("Water tank → drip line → crop roots", "Ikigega → umuyoboro → imizi y'ibihingwa"),
  flowMoistureNow: p("Moisture now: {m}%", "Amazi ubu: {m}%"),
  flowCropNeed: p("Water suggested: {mm} mm", "Amazi asabwa: {mm} mm"),
  flowOn: p("Water is flowing (demo)", "Amazi aragenda (urugero)"),
  flowOff: p("Water is not flowing", "Amazi ntayenda"),
  flowTank: p("Water tank", "Ikigega cy'amazi"),
  flowRoots: p("Roots", "Imizi"),
  pumpTitle: p("Demo pump control", "Igenzura ry'ipompe y'urugero"),
  pumpBadge: p("Simulation only", "Urugero gusa"),
  pumpDisclaimer: p(
    "No pump or valve is connected. This button only runs a short demo timer.",
    "Nta pompe cyangwa isanzure ry'amazi bihujwe. Iyi buto ikora gusa ingengabihe ngufi y'urugero."
  ),
  pumpStart: p("Start demo run (45 s)", "Tangiza urugero (amasegonda 45)"),
  pumpStop: p("Stop demo", "Hagarika urugero"),
  pumpRemaining: p("Demo run · {time} left", "Urugero · {time} asigaye"),
  pumpFinishedToast: p(
    "Demo run finished. No real watering happened, and demo readings did not change.",
    "Urugero rwarangiye. Nta mazi nyakuri yavomerejwe, kandi ibisomwa by'urugero ntibyahindutse."
  ),
  pumpStartToast: p("Demo run started. No physical pump is connected.", "Urugero rwatangijwe. Nta pompe nyakuri ihujwe."),
  pumpFirst: p("Choose “Water now” to use the demo control.", "Banza uhitemo “Vomera nonaha” kugira ngo ukoreshe igenzura ry'urugero."),
  amountLabel: p("How much water", "Amazi angana iki"),
  timingLabel: p("Best time to water", "Igihe cyiza cyo kuvomera"),
  nextCheckLabel: p("Then check again", "Hanyuma wongere ugenzure"),
  ourAdviceLabel: p("Our advice", "Inama yacu"),
  detailsTitle: p("Irrigation details", "Amakuru yuzuye y'kuvomera"),
  detailsMoisture: p("Soil moisture", "Amazi mu butaka"),
  detailsTarget: p("Healthy range", "Urwego rwiza"),
  detailsRain: p("Rain in the next 24 h", "Imvura mu masaha 24 ari imbere"),
  detailsCrop: p("Crop and stage", "Igihingwa n'ikigero cyacyo"),
  detailsAmount: p("Water suggested", "Amazi asabwa"),
  detailsTiming: p("Timing", "Igihe"),
  detailsMethod: p("How to water", "Uburyo bwo kuvomera"),
  detailsMethodBody: p(
    "Use drip lines where you have them, or a watering can close to the plant base. Water early in the morning or late in the afternoon.",
    "Koresha imiyoboro y'amatoneku niba uyifite, cyangwa ikinyabiziga cyo kuvomera hafi y'ibihingwa. Vomera mu gitondo kare cyangwa nimugoroba."
  ),
  detailsDisclaimer: p(
    "These are demo recommendations based on simulated readings. No physical device is being monitored.",
    "Aya ni inama z'urugero zishingiye ku bisomwa by'urugero. Nta gikoresho nyakuri kiri gukurikiranwa."
  ),
  moreDetails: p("More about this advice", "Ibindi kuri iyi nama"),

  // ---------- Soil & fertilizer ----------
  soilTitle: p("Soil & fertilizer", "Ubutaka n'ifumbire"),
  soilLead: p("Check soil pH first. Then choose the right fertilizer.", "Banza urebe pH y'ubutaka. Hanyuma uhitemo ifumbire ikwiye."),
  phTitle: p("Soil pH", "pH y'ubutaka"),
  phRule: p("Always check soil pH before choosing fertilizer.", "Buri gihe banza urebe pH y'ubutaka mbere yo guhitamo ifumbire."),
  phWordThen: p("Then", "Hanyuma"),
  phFlowTitle: p("How you are guided", "Uko tugufasha gutekereza"),
  phFlowCheck: p("Check pH", "Reba pH"),
  phFlowGrow: p("Grow well", "Kura neza"),
  phFlowLime: p("Lime first", "Banza amakoro"),
  phFlowFertilize: p("Then fertilize", "Hanyuma ifumbire"),
  phCondTooAcidic: p("Too acidic", "Ubutaka bukaze cyane"),
  phCondSlightlyAcidic: p("Slightly acidic", "Ubutaka bukaze gato"),
  phCondGood: p("In the healthy range", "Buri mu rwego rwiza"),
  phCondAlkaline: p("Too alkaline", "Bufite pH ndende cyane"),
  soilConditionTitle: p("Soil condition", "Imiterere y'ubutaka"),
  soilHealthLabel: p("Soil health", "Ubuzima bw'ubutaka"),
  phRange: p("Healthy range {min}–{max}", "Urwego rwiza {min}–{max}"),
  soilTypeLabel: p("Soil type", "Ubwoko bw'ubutaka"),
  soilTypeValue: p("Sandy loam", "Ubutaka bw'umucanga"),
  soilMsgTooAcidic: p(
    "Your soil is sour. Crops cannot take up fertilizer well until this is corrected.",
    "Ubutaka bwawe bukaze. Ibihingwa ntibishobora gufata ifumbire neza ubutaka butabanza kuvurwa."
  ),
  soilMsgGood: p(
    "Your soil pH is in a good range for your crop. Fertilizer can work well.",
    "pH y'ubutaka bwawe iri mu rwego rwiza ku bihingwa byawe. Ifumbire ikora neza."
  ),
  soilMsgAlkaline: p(
    "Your soil is too alkaline. Choose advice for your soil type, and ask an agronomist.",
    "Ubutaka bwawe bufite pH ndende cyane. Hitamo inama zikwiranye n'ubutaka bwawe, kandi ubaze inzobere mu buhinzi."
  ),
  soilMsgManaged: p(
    "Lime has been recorded. The soil is still acidic today, and it will take time to correct.",
    "Amakoro yanditswe. Ubu ubutaka buracyari bukaze, kandi bizatwara igihe kugira ngo bukemure."
  ),
  npkTitle: p("NPK · soil nutrients", "NPK · intungamubiri z'ubutaka"),
  npkNote: p("Shown when a soil test or probe result is available.", "Bigaragaramo iyo isuzuma ry'ubutaka cyangwa igikoresho bibonetse."),
  npkN: p("Nitrogen (N)", "Azote (N)"),
  npkP: p("Phosphorus (P)", "Phosphore (P)"),
  npkK: p("Potassium (K)", "Potasiyumu (K)"),
  levelLow: p("Low", "Bike"),
  levelMedium: p("Medium", "Biringaniye"),
  levelGood: p("Adequate", "Bihagije"),
  npkSource: p("Demo soil test · {days} days ago", "Isuzuma ry'ubutaka ry'urugero · hashize iminsi {days}"),
  npkRealNote: p("On a real farm, NPK is only shown when a soil test or nutrient probe has measured it.", "Ku sambu nyakuri, NPK igaragara gusa iyo isuzuma ry'ubutaka cyangwa igikoresho gipima intungamubiri byayipimye."),
  limeAlertTitle: p("Check lime before fertilizer", "Banza urebe amakoro mbere y'ifumbire"),
  limeAlertBody: p(
    "Your soil pH is {ph} — too acidic. Adding fertilizer now would waste money. First, check how much lime your soil needs.",
    "pH y'ubutaka wawe ni {ph} — bukaze cyane. Kongera ifumbire ubu byatakaza amafaranga. Banza urebe ingano y'amakoro ubutaka bwawe bukeneye."
  ),
  stepCheckPh: p("Check soil pH", "Reba pH y'ubutaka"),
  stepCheckPhDone: p("Done — demo pH is {ph}.", "Byakozwe — pH y'urugero ni {ph}."),
  stepLime: p("Test the lime need, then apply lime", "Suzuma ingano y'amakoro, hanyuma uyashyire"),
  stepLimeDone: p("Lime application recorded.", "Ko washyize amakoro byanditswe."),
  stepLimeWaiting: p("Not done yet.", "Biratagirwa."),
  stepFertilizer: p("Then add the right fertilizer", "Hanyuma ukoreshe ifumbire ikwiye"),
  stepFertilizerDone: p("Fertilizer guidance is open below.", "Inama z'ifumbire zifunguye hepfo."),
  stepFertilizerWaiting: p("Locked until the lime step is recorded.", "Birafungiye kugeza amakoro anditswe."),
  limeHowMuch: p("How much lime?", "Amakoro angahe?"),
  limeTestNote: p(
    "The exact amount needs a lime requirement test. Ask an agronomist or your extension worker.",
    "Ingano nyayo isaba isuzuma ry'amakoro. Baza inzobere mu buhinzi cyangwa umukozi w'ubuhinzi w'akarere."
  ),
  recordLime: p("Record lime application", "Andika ko washyize amakoro"),
  limeRecordedBanner: p("Lime application recorded", "Ko washyize amakoro byanditswe"),
  limeRecordedBody: p(
    "Good. Acidity takes time to change. Use the fertilizer advice below after the lime has worked into the soil, and re-test before adding fertilizer.",
    "Ni byiza. Ubutaka bukeneye igihe kugira ngo impinduka ziboneke. Koresha inama z'ifumbire hepfo nyuma y'uko amakoro akora, kandi wongere usuzume mbere yo kongeramo ifumbire."
  ),
  limeSheetTitle: p("Have you applied lime?", "Waba warashyize amakoro?"),
  limeSheetBody: p(
    "Only record this if you have already applied lime to this farm. The demo will then open the fertilizer guidance for the next step.",
    "Andika ibi gusa niba warashyije amakoro kuri iyi sambu. Uru rugero ruzahita rufungura inama z'ifumbire ku rukiko rukurikira."
  ),
  limeConfirm: p("Yes, I have applied lime", "Yego, nashyize amakoro"),
  limeCancel: p("Not yet", "Oya, ntirabikora"),
  limeToast: p("Lime application recorded. Fertilizer guidance is now open.", "Ko washyize amakoro byanditswe. Inama z'ifumbire zifunguye."),
  limeAggroSheetTitle: p("Ask an agronomist about lime", "Baza inzobere mu buhinzi ku makoro"),
  limeAggroSheetBody: p(
    "In the full product, this sends your soil readings to an agronomist or extension worker. In this prototype, no message is sent — only your request is recorded.",
    "Mu gicuruzwa cyuzuye, ibi byohereza ibisomwa by'ubutaka bwawe ku nzobere mu buhinzi cyangwa umukozi w'ubuhinzi. Muri iki kigeragezo, nta butumwa buhabwa — twandika gusa ko usabye."
  ),
  agronomistConfirmBtn: p("Record my request (demo)", "Andika ko nsabye (demo)"),
  requestRecordedToast: p("Your request is recorded (demo). No real message was sent.", "Ko wasabye byanditswe (demo). Nta butumwa nyakuri bwoherejwe."),
  fertTitle: p("Fertilizer guidance", "Inama z'ifumbire"),
  fertLockedTitle: p("Fertilizer advice is locked", "Inama z'ifumbire zirafungiye"),
  fertLockedBody: p(
    "We will not recommend a fertilizer until the soil acidity is addressed. Lime first — fertilizer later.",
    "Ntabwo twakwandikira ifumbire kugeza ubutaka bukemuwe. Banza amakoro — ifumbire nyuma."
  ),
  fertUnlockedNote: p("Soil pH is in the healthy range, so this guidance fits your soil.", "pH y'ubutaka iri mu rwego rwiza, ni ko inama zikwiranye n'ubutaka bwawe."),
  fertAfterLimeNote: p("Based on your lime record. Confirm with an agronomist before applying.", "Zishingiye ku byanditswe ku makoro. Emeza n'inzobere mbere yo gushyira."),
  fertProduct: p("Recommended product", "Igicuruzwa gisabwa"),
  fertDose: p("Suggested dose", "Ingano isabwa"),
  fertTiming: p("When to apply", "Igihe cyo gushyira"),
  fertWhy: p("Why this one", "Impamvu iyi"),
  fertNoteLabel: p("Keep in mind", "Icyitonderwa"),
  phCheckedGood: p("Soil pH checked: {ph} — in the healthy range.", "pH y'ubutaka yagenzuwe: {ph} — iri mu rwego rwiza."),

  // ---------- Crop health ----------
  cropTitle: p("Crop health", "Ubuzima bw'ibihingwa"),
  cropLead: p(
    "Take a photo of one leaf. Get a quick first look — not a final diagnosis.",
    "Fata ifoto y'ikibabi kimwe. Bona igitekerezo cya mbere — ntabwo ari isuzuma ryanyuma."
  ),
  photoTitle: p("Leaf photo", "Ifoto y'ikibabi"),
  photoHint: p("JPG, PNG or WebP · under 10 MB", "JPG, PNG cyangwa WebP · munsi ya MB 10"),
  photoEmptyTitle: p("Add a clear photo of one leaf", "Ongeraho ifoto isobanutse y'ikibabi kimwe"),
  photoEmptyBody: p(
    "Use daylight. Fill the frame with the leaf. Keep the camera steady.",
    "Koresha urumuri rw'izuba. Vugurura ifoto yuzuye ikibabi. Fata ifoto utajunjurika."
  ),
  takePhoto: p("Take photo", "Fata ifoto"),
  addPhoto: p("Add photo", "Ongeraho ifoto"),
  changePhoto: p("Change photo", "Hindura ifoto"),
  sampleTitle: p("Or try a demo photo", "Cyangwa gerageza ifoto y'urugero"),
  sampleHealthy: p("Healthy leaf", "Ikibabi kizima"),
  samplePest: p("Chewed leaf", "Ikibabi kiriwe"),
  sampleDisease: p("Streaked leaf", "Ikibabi gifite imirongo"),
  sampleStress: p("Dry, curled leaf", "Ikibabi cyumye, cyizinga"),
  analyze: p("Analyze photo", "Sesengura ifoto"),
  analyzing: p("Looking at the leaf…", "Turimo kureba ikibabi…"),
  analyzeStep0: p("Checking leaf colour…", "Kureba ibara ry'ikibabi…"),
  analyzeStep1: p("Looking for spots and holes…", "Gushakisha amadoa n'ibyobo…"),
  analyzeStep2: p("Writing simple advice…", "Kwandika inama zoroshye…"),
  resultTitle: p("First look", "Igisubizo cya mbere"),
  resultEmptyTitle: p("Your result will appear here", "Igisubizo cyawe kizagaragara hano"),
  resultEmptyBody: p(
    "A quick screening can help you decide what to check next. It cannot replace an agronomist or a laboratory test.",
    "Isuzuma ryihuse rikwereka icyo gukurikira. Ntisimbura inzobere mu buhinzi cyangwa isuzuma rya laboratoire."
  ),
  leafAlt: p("A fresh green leaf", "Ikibabi kibisi"),
  photoAlt: p("Selected crop leaf preview", "Ifoto y'ikibabi cyatoranyijwe"),
  confidenceLabel: p("Screening confidence", "Icyizere cy'isuzuma"),
  methodDemo: p("Demo finding", "Igisubizo cy'urugero"),
  methodColour: p("On-device photo check", "Isuzuma ry'ifoto kuri iki gikoresho"),
  whatWeNoticed: p("What we noticed", "Ibyo twabonye"),
  whyItMatters: p("Why it matters", "Impamvu bibaye ngombwa"),
  nextStep: p("Suggested next step", "Igikorwa gikurikira"),
  confirmationRequired: p("Agronomist confirmation required", "Bisaba ko inzobere mu buhinzi yemeza"),
  confirmationOk: p("No agronomist confirmation needed for this result", "Iki gisubizo nticyisaba ko inzobere yemeza"),
  preliminaryNote: p(
    "Preliminary screening only — not a confirmed diagnosis. AI can be wrong.",
    "Isuzuma ryambere gusa — ntabwo ari isuzuma ryanyuma ryemejwe. AI ishobora kwibeshya."
  ),
  saveReport: p("Save report", "Bika raporo"),
  savedReport: p("Saved to your reports", "Byabitswe kuri raporo zawe"),
  askAgronomist: p("Ask an agronomist", "Baza inzobere mu buhinzi"),
  reviewRequestedChip: p("Review requested (demo)", "Isuzuma ryasabwe (demo)"),
  tryAnother: p("Take another photo", "Fata indi foto"),
  savedReportsTitle: p("Crop health reports", "Raporo z'ubuzima bw'ibihingwa"),
  savedReportsEmpty: p("No crop reports yet. Your saved results will appear here.", "Nta raporo z'ibihingwa. Ibisubizo wabitse bizagaragara hano."),
  uploadError: p("We could not open that photo. Please try a JPG or PNG picture.", "Ntitwashoboye gufungura iyo foto. Gerageza ifoto ya JPG cyangwa PNG."),
  uploadTooLarge: p("That photo is too large. Please choose one under 10 MB.", "Iyo foto ni nini cyane. Hitamo ifoto iri munsi ya MB 10."),
  agronomistSheetTitle: p("Ask an agronomist to confirm", "Saba inzobere mu buhinzi kugenzura"),
  agronomistSheetBody: p(
    "In the full product, this sends your photo and first-look result to an agronomist or extension worker. In this prototype, we only record your request — no message is sent.",
    "Mu gicuruzwa cyuzuye, ibi byohereza ifoto n'igisubizo byawe ku nzobere mu buhinzi cyangwa umukozi w'ubuhinzi. Muri iki kigeragezo, twandika gusa ko usabye — nta butumwa buhabwa."
  ),
  agronomistSheetConfirm: p("Record my request (demo)", "Andika ko nsabye (demo)"),
  reportSavedToast: p("Report saved. You can find it under AI Advice.", "Raporo yabitswe. Ushobora kuyisanga mu Nama za AI."),
  reviewRequestedToast: p("Review request recorded (demo). No real message was sent.", "Ko wasabye isuzuma byanditswe (demo). Nta butumwa nyakuri bwoherejwe."),
  analysisRunsNote: p("The photo check runs on this device. Nothing is uploaded to a server in this prototype.", "Isuzuma ry'ifoto rikorwa kuri iki gikoresho. Muri iki kigeragezo nta kintu koherezwa kuri seriveri."),
  insightLabel: p("Good to know", "Mbese wari uziko"),

  // ---------- Advice & activity ----------
  adviceTitle: p("Advice & activity", "Inama n'ibikorwa"),
  needsYou: p("Needs your attention", "Bikeneye kwitabwaho"),
  adviceLead: p("Everything suggested or recorded for this farm, newest first.", "Byose byasabwe cyangwa byanditswe kuri iyi sambu, bishya mbere."),
  filterAll: p("All", "Byose"),
  filterAdvice: p("Advice", "Inama"),
  filterIrrigation: p("Irrigation", "Kuvomera"),
  filterSoil: p("Soil", "Ubutaka"),
  filterCrop: p("Crop health", "Ubuzima bw'ibihingwa"),
  activityTitle: p("Recent activity", "Ibikorwa bya vuba"),
  emptyActivity: p("Nothing has been recorded for this farm yet.", "Nta kintu kirandikwa kuri iyi sambu."),
  emptyFilter: p("Nothing in this category yet.", "Nta kintu kirimo muri iki cyiciro."),
  markAsDone: p("Mark as done", "Emeza ko byarangiye"),
  markDoneToast: p("Nice work — marked as done.", "Ni byiza — byanditswe ko byarangiye."),
  markUndoneToast: p("Moved back to your to-do list.", "Byasubijwe ku rutonde rw'ibikorwa."),
  donePill: p("Done", "Byarangiye"),
  timeUnknown: p("Today", "Uyu munsi"),

  // ---------- Profile ----------
  profileTitle: p("Profile", "Umwirondoro"),
  profileLead: p("Your account, language and connected tools.", "Konti yawe, ururimi n'ibikoresho byahujwe."),
  languageTitle: p("Language", "Ururimi"),
  languageBody: p("The whole app changes language straight away.", "Porogaramu yose ihindura ururimi ako kanya."),
  accessibilityTitle: p("Make it easier to use", "Korohereza ikoreshwa"),
  voiceToggle: p("Read advice aloud", "Soma inama mu ijwi"),
  voiceBody: p("Uses your phone's voice. Available voices depend on your device.", "Ikoresha ijwi rya telefoni yawe. Amajwi aboneka bitewe n'igikoresho."),
  vibrationToggle: p("Vibration feedback", "Kunyeganyega"),
  vibrationBody: p("A gentle buzz when something is saved. Only on phones that support it.", "Kunyeganyega gato iyo hari icyanditswe. Gusa kuri telefoni zibishyigikira."),
  bigTextToggle: p("Larger text", "Inyandiko nini"),
  bigTextBody: p("Makes all text a little bigger.", "Bikura inyandiko zose gato."),
  settingSavedToast: p("Setting saved.", "Ibyo wahisemo byabitswe."),
  switchOn: p("On", "Birakora"),
  switchOff: p("Off", "Ntibikora"),
  myFarms: p("My farms", "Amasambu yanjye"),
  viewingNow: p("Viewing now", "Ureba ubu"),
  viewFarm: p("View farm", "Reba isambu"),
  connectedTitle: p("What is connected in this demo", "Ibihujwe muri iki kigeragezo"),
  connectedBody: p("We want to be clear about what is real and what is simulated.", "Turashaka kugira icyo tuvuze neza ku kuri n'iby'urugero."),
  statusSimulated: p("Simulated", "By'urugero"),
  statusOnDevice: p("On-device demo", "Bikorwa kuri iki gikoresho"),
  statusNotConnected: p("Not connected", "Ntibihujwe"),
  toolSensor: p("Soil sensor (moisture, pH, temperature)", "Igikoresho gipima ubutaka (amazi, pH, ubushyuhe)"),
  toolWeather: p("Weather forecast", "Iteganyagihe ry'ikirere"),
  toolAi: p("Leaf photo screening", "Isuzuma ry'ifoto y'ikibabi"),
  toolPump: p("Pump and valve control", "Igenzura ry'ipompe n'isanzure"),
  toolSms: p("SMS alerts", "Ubutumwa bwa SMS"),
  toolCloud: p("Cloud sync and backup", "Guhuza n'igicu no kubika"),
  toolAgronomist: p("Agronomist consultation", "Kubaza inzobere mu buhinzi"),
  plannedTitle: p("Ready for the next step", "Byiteguye intambwe ikurikira"),
  plannedBody: p("The prototype is built so these can be added without redesigning the app.", "Iki kigeragezo cyubatswe ku buryo ibi bishobora kongerwaho nta guhindura porogaramu."),
  plannedChip: p("Planned", "Biteganyijwe"),
  plannedEsp32: p("ESP32 boards, soil moisture and pH sensors, NPK probes", "Ibikoresho bya ESP32, ibipima amazi na pH, n'igipima NPK"),
  plannedDrones: p("Shared cooperative drones", "Droni z'ikoraniro ry'abahinzi"),
  plannedBackend: p("Firebase or Supabase sync and accounts", "Guhuza na Firebase cyangwa Supabase n'ama konti"),
  plannedAi: p("Cloud AI image-analysis service", "Serivisi ya AI isesengura amafoto mu gicu"),
  plannedSms: p("SMS and push notifications", "Ubutumwa bwa SMS n'imenyesha"),
  plannedAgro: p("Agronomist consultation portal", "Urubuga rwo kubaza inzobere mu buhinzi"),
  demoDataTitle: p("Demo and data", "Urugero n'amakuru"),
  resetDemo: p("Reset the demo", "Subizmo urugero"),
  resetBody: p("This clears saved choices and brings back the welcome screen.", "Ibi bisenya ibyahiswemo kandi bigarura urupapuro rw'ikaze."),
  resetConfirmTitle: p("Reset the demo?", "Gusubiza urugero?"),
  resetConfirmBody: p("All choices you made in this demo will be cleared. The demo readings will come back as they were.", "Ibyo wahisemo byose muri uru rugero bizasenywa. Ibisomwa by'urugero bizagaruka nk'uko byari biri."),
  resetConfirmBtn: p("Yes, reset", "Yego, subiza"),
  aboutTitle: p("About Agro-field Assistant", "Ku bijyanye na Agro-field Assistant"),
  aboutBody: p(
    "A decision-support companion for smallholder farmers in Rwanda. Grow smarter. Save water. Improve harvests.",
    "Incutu y'ubufasha mu byemezo ku bahinzi bato b'u Rwanda. Tera imbere n'ubwenge. Bungabunga amazi. Ongera umusaruro."
  ),
} as const satisfies Record<string, Loc>;

export type StrKey = keyof typeof STR;

export const fill = (template: string, vars?: Record<string, string | number>): string =>
  vars ? template.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? "")) : template;

export const fillLoc = (l: Loc, vars?: Record<string, string | number>): Loc => ({
  en: fill(l.en, vars),
  rw: fill(l.rw, vars),
});

export const tr = (lang: Lang, key: StrKey, vars?: Record<string, string | number>): string =>
  fill(STR[key][lang], vars);

export const locText = (l: Loc, lang: Lang): string => l[lang];

/** Number + unit formatting stays identical across languages. */
export const fmtNum = (n: number, digits = 0): string => n.toFixed(digits);
