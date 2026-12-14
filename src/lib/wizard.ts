// Protocol wizard: turns a few answers into a recommended stack.
// Pure function so it can be tested and tweaked without touching the UI.

export type Goal = "muscle" | "strength" | "endurance" | "hybrid" | "fight" | "fatloss" | "sleep";
export type Race = "none" | "short" | "half" | "marathon" | "tri" | "cycling";
export type Caffeine = "yes" | "sensitive" | "no";
export type Level = "low" | "ok" | "unsure";

export interface Answers {
  age18: boolean | null; // confirmed 18 or over
  goal: Goal | null;
  race: Race; // endurance only
  weeksToEvent: "none" | "under4" | "4to8" | "over8";
  days: "2-3" | "4-5" | "6+" | null;
  caffeine: Caffeine | null;
  protein: Level | null; // eats enough protein from food?
  dairy: boolean; // ok with whey
  fish: boolean; // eats oily fish 2x a week
  sleep: "good" | "fair" | "poor" | null;
  snore: boolean; // snores heavily / possible sleep apnoea
  medical: boolean; // medical condition or medication
}

export const EMPTY: Answers = {
  age18: null,
  goal: null,
  race: "none",
  weeksToEvent: "none",
  days: null,
  caffeine: null,
  protein: null,
  dairy: true,
  fish: false,
  sleep: null,
  snore: false,
  medical: false,
};

export interface Pick {
  sku: string;
  why: string;
  core: boolean; // core of the stack vs optional extra
}

export interface Result {
  picks: Pick[];
  notes: string[];
  bundleSku?: string; // matching ready-made protocol, if any
  blocked?: string; // reason the wizard won't recommend anything
}

const GOAL_BUNDLE: Partial<Record<Goal, string>> = {
  muscle: "IP-BUN-SIZE",
  strength: "IP-BUN-POWER",
  endurance: "IP-BUN-ENDURE",
  hybrid: "IP-BUN-HYBRID",
  fight: "IP-BUN-FIGHT",
};

export function recommend(a: Answers): Result {
  if (a.age18 === false) {
    return { picks: [], notes: [], blocked: "Our protocols are for adults 18 and over. Talk to a sports dietitian about food-first fuelling for young athletes." };
  }
  const picks: Pick[] = [];
  const notes: string[] = [];
  const add = (sku: string, why: string, core = true) => {
    if (!picks.some((p) => p.sku === sku)) picks.push({ sku, why, core });
  };
  const g = a.goal;
  const strengthSide = g === "muscle" || g === "strength" || g === "hybrid" || g === "fight" || g === "fatloss";
  const enduranceSide = g === "endurance" || g === "hybrid" || g === "fight";

  // Creatine: the base of almost every stack.
  if (g === "endurance") add("IP-CRE-150", "Helps with strength work and repeated sprints. Some runners gain 1 to 2 kg of water weight, so it's optional for pure endurance.", false);
  else if (g !== "sleep") add("IP-CRE-150", "The base of every protocol: 5 g a day, every day, including rest days.");
  else add("IP-CRE-150", "Creatine is worth taking for anyone who trains, even with a sleep focus.", false);

  // Protein gap.
  if (strengthSide && a.protein !== "ok") {
    if (a.dairy) add("IP-WPI-1KG", "You may be short of protein. One or two scoops a day closes the gap for muscle gain and recovery.");
    else add("IP-EAA-300", "You may be short of protein and avoid dairy. EAAs give you the muscle-building amino acids without whey.");
  }
  if ((g === "muscle" || g === "hybrid" || g === "fight") && a.days !== "2-3" && !picks.some((p) => p.sku === "IP-EAA-300")) {
    add("IP-EAA-300", "Sip during long or fasted sessions to support training volume.", g !== "muscle" || a.days === "6+");
  }
  if (g === "fatloss") notes.push("For fat loss, keep protein high and lift heavy so the weight you lose is fat, not muscle.");

  // Pre-workout / caffeine.
  if ((g === "strength" || g === "muscle" || g === "hybrid") && a.caffeine === "yes") {
    add("IP-PRE-30", "Caffeine is one of the few performance supplements with strong evidence. Use it before your hardest sessions.", g === "strength");
  } else if ((g === "strength" || g === "muscle") && a.caffeine !== "yes") {
    add("IP-PUMP-30", "A caffeine-free pre-workout, since you'd rather avoid caffeine.", false);
  }

  // Endurance.
  if (enduranceSide) {
    add("IP-ELE-30", "Replace the sodium you sweat out, especially in long or hot sessions.");
    const long = ["half", "marathon", "tri", "cycling"].includes(a.race);
    if (g === "endurance" && (long || a.race === "none")) add("IP-CARB-1KG", "Carbohydrate during sessions over 60 to 90 minutes keeps your pace up.", long);
    if (long) add("IP-GEL-12", "Race-day fuel. Practise with gels in your long sessions first.");
    if (g === "endurance") add("IP-BEET-300", "Nitrate may improve endurance efficiency. Use it before key sessions and on race day.", a.race !== "none");
  }
  // Beta-alanine needs 4+ weeks of loading.
  if (g === "hybrid" || g === "fight" || g === "strength" || (g === "endurance" && (a.race === "short" || a.race === "tri" || a.race === "cycling"))) {
    if (a.weeksToEvent === "under4") notes.push("Beta-alanine takes 4+ weeks of daily use to work, so it's left out before an event this close.");
    else add("IP-BAL-200", "Helps in hard 1 to 4 minute efforts. Start now: it builds up over 4+ weeks.", g !== "strength");
  }

  // Joints & recovery.
  if (g === "fight" || (g === "endurance" && a.days === "6+") || g === "strength") {
    add("IP-COL-300", "Taken before training, collagen may support tendons and joints under heavy load.", g === "fight");
  }
  if (!a.fish) add("IP-OMG-120", "You don't eat much oily fish, so fish oil covers your omega-3s.", false);

  // Sleep.
  const sleepFocus = g === "sleep" || a.sleep === "poor";
  if (sleepFocus || a.sleep === "fair") {
    add("IP-MAG-120", "Evidence is limited, but magnesium in the evening may help some people fall asleep, especially if their diet is low in it.", sleepFocus);
    add("IP-EYE-1", "Total darkness is one of the simplest sleep upgrades.", sleepFocus);
    if (a.snore) {
      notes.push("You mentioned heavy snoring. That can be a sign of sleep apnoea, so see your GP before trying mouth tape. We've left tape out of your stack.");
      add("IP-NAS-30", "Nasal strips can make nose breathing more comfortable. They don't treat sleep apnoea.", false);
    } else {
      add("IP-MTP-30", "Optional: a nasal-breathing reminder some people like. Evidence is limited, so stop if it's uncomfortable.", false);
    }
    if (a.caffeine === "yes") notes.push("Keep caffeine before about 2 pm if sleep is your priority.");
  }

  // Testing tools.
  add("IP-TEST-KIT", "Start with a baseline. Vitamin D, iron and zinc are only worth taking if a test shows you're low.", false);
  if (enduranceSide) add("IP-HRM-1", "Train in the right zones and track recovery.", false);
  if (g === "muscle" || g === "fatloss") add("IP-SKF-1", "Track body-fat change every 4 weeks, not just weight.", false);
  if (g === "strength") add("IP-GRIP-1", "Grip strength is a quick readiness check before heavy days.", false);

  if (a.caffeine === "sensitive" || a.caffeine === "no") notes.push("Your stack has no added caffeine.");
  if (a.medical) notes.push("You take medication or have a medical condition, so check this stack with your GP or pharmacist first.");

  return { picks, notes, bundleSku: g ? GOAL_BUNDLE[g] : undefined };
}
