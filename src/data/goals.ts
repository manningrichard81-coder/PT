// Shop-by-goal tiles and protocol imagery.
// Athlete images: AI-generated for Iron Protocol in Canva (same studio backdrop for consistency).
// Swap in real shoot photos later by replacing the files in public/img/athletes/.
export interface GoalTile {
  word: string;
  label: string;
  href: string;
  img?: string;
}

export const GOALS: GoalTile[] = [
  { word: "Size", label: "Build muscle", href: "/protocols/size", img: "/img/athletes/size.jpg" },
  { word: "Strength", label: "Lift heavier", href: "/protocols/power", img: "/img/athletes/strength.jpg" },
  { word: "Endure", label: "Go further", href: "/protocols/endurance", img: "/img/athletes/endurance.jpg" },
  { word: "Hybrid", label: "Lift and run", href: "/protocols/hybrid", img: "/img/athletes/hybrid.jpg" },
  { word: "Fight", label: "Combat and contact", href: "/protocols/fight" },
  { word: "Recover", label: "Sleep and recovery", href: "/protocols/recovery-and-sleep" },
];

export const BUNDLE_IMG: Record<string, string | undefined> = {
  "IP-BUN-SIZE": "/img/athletes/size.jpg",
  "IP-BUN-POWER": "/img/athletes/strength.jpg",
  "IP-BUN-ENDURE": "/img/athletes/endurance.jpg",
  "IP-BUN-HYBRID": "/img/athletes/hybrid.jpg",
  "IP-BUN-START": "/img/athletes/hybrid.jpg",
};

export const ANNOUNCEMENTS = [
  "20% off your first order",
  "Free shipping on orders over $99",
  "Save up to 25% when you pay 3 months upfront",
  "Shipped from Australia",
  "Change or cancel your subscription any time",
];

export const FAQS = [
  {
    q: "How do subscriptions work?",
    a: "Pick a protocol or build your own, then choose monthly or 3 months upfront at the basket. Monthly ships every month. 3 months upfront is billed once and ships in one box, at the best price. You can switch between them or cancel from your account at any time.",
  },
  {
    q: "Which protocol is right for me?",
    a: "Take the 60-second quiz. It asks about your goal, your event, your diet and your sleep, then recommends a stack with an evidence grade and source for every product.",
  },
  {
    q: "How much do I save with a protocol?",
    a: "Protocols are 15% cheaper than buying the products separately on a monthly subscription, and 25% cheaper when you pay 3 months upfront. Build-your-own stacks of 3 or more supplements get an extra 10% off.",
  },
  {
    q: "Are your supplements backed by evidence?",
    a: "We build around ingredients with the strongest evidence, like creatine, protein, caffeine, beta-alanine, nitrate and electrolytes. The Australian Institute of Sport rates all of these as Group A. Where evidence is weaker, we say so on the product.",
  },
  {
    q: "Is mouth tape safe?",
    a: "Mouth tape is a nasal-breathing reminder, not a treatment. Don't use it if you snore heavily, may have sleep apnoea or can't breathe freely through your nose. If in doubt, ask your GP first.",
  },
  {
    q: "I compete in a drug-tested sport. Can I use these?",
    a: "Check every supplement with your sport's anti-doping body before use. [Add batch-testing details here once your supplier confirms them.]",
  },
  {
    q: "Where do you ship and how long does it take?",
    a: "We ship Australia-wide. Metro deliveries usually take 2 to 5 business days and regional 4 to 8. Shipping is free on orders over $99, otherwise $9.95.",
  },
];
