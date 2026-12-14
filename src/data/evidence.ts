// Evidence notes used by the protocol wizard.
// Grades follow the Australian Institute of Sport (AIS) Sports Supplement Framework:
//   A = strong evidence for use in specific situations, B = emerging evidence, C = little evidence of benefit.
// Wording here is deliberately general (no therapeutic claims): see TGA/FSANZ rules before changing it.

export type Grade = "A" | "B" | "C" | "tool";

export interface Source {
  label: string;
  url: string;
}

export const SOURCES = {
  ais: { label: "AIS Sports Supplement Framework (ABCD groups)", url: "https://www.ais.gov.au/__data/assets/pdf_file/0006/1082517/AIS-Supplement-Framework-ABCD-System_v5.pdf" },
  issnCreatine: { label: "ISSN position stand: creatine (Kreider et al., 2017)", url: "https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0173-z" },
  issnBetaAlanine: { label: "ISSN position stand: beta-alanine (Trexler et al., 2015)", url: "https://jissn.biomedcentral.com/articles/10.1186/s12970-015-0090-y" },
  magnesiumSleep: { label: "Magnesium for insomnia in older adults: systematic review (Mah & Pitre, 2021)", url: "https://pubmed.ncbi.nlm.nih.gov/33865376/" },
  mouthTape: { label: "Mouth taping systematic review (Rhee et al., PLOS One 2025)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12094774/" },
} satisfies Record<string, Source>;

export interface Evidence {
  grade: Grade;
  summary: string;
  sources: Source[];
}

// Keyed by product SKU.
export const EVIDENCE: Record<string, Evidence> = {
  "IP-CRE-150": {
    grade: "A",
    summary: "The most studied sports supplement. 3 to 5 g a day supports strength, power and lean mass gains in repeated high-intensity training.",
    sources: [SOURCES.issnCreatine, SOURCES.ais],
  },
  "IP-WPI-1KG": {
    grade: "A",
    summary: "A convenient way to reach daily protein targets (about 1.6 g per kg body weight a day for muscle gain). Food first; powder fills the gap.",
    sources: [SOURCES.ais],
  },
  "IP-EAA-300": {
    grade: "B",
    summary: "Essential amino acids are the part of protein that drives muscle building. Useful around fasted training or if you don't use dairy protein. Not needed if you already hit protein targets.",
    sources: [SOURCES.ais],
  },
  "IP-PRE-30": {
    grade: "A",
    summary: "Caffeine (in this pre-workout) has strong evidence for performance. Contains a high caffeine dose: skip if you're sensitive or train late in the day.",
    sources: [SOURCES.ais],
  },
  "IP-PUMP-30": {
    grade: "B",
    summary: "Caffeine-free pre-workout for evening training or caffeine-sensitive lifters. Most of the ingredients have weaker evidence than caffeine itself.",
    sources: [SOURCES.ais],
  },
  "IP-BAL-200": {
    grade: "A",
    summary: "Improves performance in hard efforts lasting about 1 to 4 minutes. Works by loading over 4+ weeks of daily use, so start well before an event.",
    sources: [SOURCES.issnBetaAlanine, SOURCES.ais],
  },
  "IP-BEET-300": {
    grade: "A",
    summary: "Dietary nitrate can improve efficiency in endurance efforts. Take 2 to 3 hours before key sessions and races.",
    sources: [SOURCES.ais],
  },
  "IP-ELE-30": {
    grade: "A",
    summary: "Replaces sodium and fluid lost in sweat during long or hot sessions.",
    sources: [SOURCES.ais],
  },
  "IP-CARB-1KG": {
    grade: "A",
    summary: "Carbohydrate during sessions over about 60 to 90 minutes helps sustain pace.",
    sources: [SOURCES.ais],
  },
  "IP-GEL-12": {
    grade: "A",
    summary: "Portable race-day carbohydrate. Practise with them in training first.",
    sources: [SOURCES.ais],
  },
  "IP-COL-300": {
    grade: "B",
    summary: "Emerging evidence that collagen with vitamin C before loading sessions supports connective tissue. Popular with fighters and runners.",
    sources: [SOURCES.ais],
  },
  "IP-OMG-120": {
    grade: "B",
    summary: "Fish oils have emerging evidence in sport. Most useful if you rarely eat oily fish.",
    sources: [SOURCES.ais],
  },
  "IP-MAG-120": {
    grade: "C",
    summary: "Little evidence of performance benefit. A 2021 review found low-quality evidence that magnesium may modestly help people fall asleep. Most useful if your diet is low in magnesium.",
    sources: [SOURCES.magnesiumSleep, SOURCES.ais],
  },
  "IP-MTP-30": {
    grade: "tool",
    summary: "Some people like tape as a nasal-breathing reminder, but a 2025 review of 10 small studies found little evidence of benefit. Don't use it if you snore heavily, may have sleep apnoea or can't breathe freely through your nose.",
    sources: [SOURCES.mouthTape],
  },
  "IP-NAS-30": {
    grade: "tool",
    summary: "Nasal strips gently open the nostrils, which some people find more comfortable for nose breathing in sleep and training.",
    sources: [],
  },
  "IP-EYE-1": {
    grade: "tool",
    summary: "A dark room is one of the simplest sleep habits. A good mask gets you there anywhere.",
    sources: [],
  },
  "IP-TEST-KIT": {
    grade: "tool",
    summary: "Measure first. Vitamin D, iron and zinc are worth supplementing only when a test shows you're low, so start with a baseline.",
    sources: [SOURCES.ais],
  },
  "IP-HRM-1": {
    grade: "tool",
    summary: "Train in the right heart-rate zones and track recovery trends.",
    sources: [],
  },
  "IP-SKF-1": {
    grade: "tool",
    summary: "Track body-fat change every 4 weeks, not just scale weight.",
    sources: [],
  },
  "IP-GRIP-1": {
    grade: "tool",
    summary: "Grip strength is a quick, repeatable marker of overall strength and readiness.",
    sources: [],
  },
};

export const GRADE_LABEL: Record<Grade, string> = {
  A: "Strong evidence",
  B: "Emerging evidence",
  C: "Limited evidence",
  tool: "Tool",
};
