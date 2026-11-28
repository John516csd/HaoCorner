export type ReceiptLine = {
  label: string;
  value: string;
  tag: string;
};

export type ReceiptFortune = {
  quote: string;
  source: string;
};

export type DeskGearId =
  | "fujifilm"
  | "headphones"
  | "keyboard"
  | "coffee"
  | "notebook";

export type DeskGearItem = {
  id: DeskGearId;
  name: string;
  shortLabel: string;
  category: string;
  tagline: string;
  specs: string[];
  note: string;
  accentColor: string;
  rotation: number;
};

export const nowReceiptData = {
  storeName: "HAO CORNER · DAILY LOG",
  branch: "SHENZHEN, CN · DESK #04",
  items: [
    {
      label: "BUILDING",
      value: "Tactile web toys & 3D vinyl",
      tag: "QTY 1",
    },
    {
      label: "LISTENING",
      value: "Eason Chan / Mayday / R&B",
      tag: "33⅓",
    },
    {
      label: "SHOOTING",
      value: "Classic Negative 35mm",
      tag: "ISO 400",
    },
    {
      label: "OBSESSED",
      value: "Pour-over & AI workflows",
      tag: "DAILY",
    },
    {
      label: "NEXT TRIP",
      value: "Chasing another snow peak",
      tag: "TBD",
    },
  ] satisfies ReceiptLine[],
  fortunes: [
    {
      quote: "慢慢地迈向听朝，静静地怀念昨日。",
      source: "陈奕迅 · 《今天只做一件事》",
    },
    {
      quote: "你问我全世界是哪里最美，答案是你身边。",
      source: "五月天 · 《任意门》",
    },
    {
      quote: "情人游天地，日月换行李。",
      source: "陈奕迅 · 《我们万岁》",
    },
    {
      quote: "Keep the pixels tactile and the shutter ready.",
      source: "DESK NOTE · 2026",
    },
    {
      quote: "Good interfaces feel like well-worn paper and brass.",
      source: "CRAFT LOG · #04",
    },
    {
      quote: "Across oceans, toward snow mountains, with music in my ears.",
      source: "FIELD JOURNAL",
    },
  ] satisfies ReceiptFortune[],
};

export const deskGearItems: DeskGearItem[] = [
  {
    id: "fujifilm",
    name: "Fujifilm Mirrorless",
    shortLabel: "Camera",
    category: "PHOTOGRAPHY",
    tagline: "Pocketable rangefinder companion for streets & snow peaks.",
    specs: ["Classic Neg", "35mm f/1.4", "RAW + JPG"],
    note: "From Sichuan's Gongga snow peaks to Jeju's coastal trails, almost every frame on this site came straight out of camera with Fuji film simulations.",
    accentColor: "#0e7a52",
    rotation: -3.5,
  },
  {
    id: "headphones",
    name: "Late-Night Headphones",
    shortLabel: "Audio",
    category: "LISTENING",
    tagline: "Warm closed-back cans for coding & deep record sessions.",
    specs: ["Lossless", "ANC Off", "Late Night"],
    note: "Pairs naturally with the 3D Vinyl Room. Nothing beats putting on Eason's live albums or The Weeknd after midnight while tweaking shaders.",
    accentColor: "#314987",
    rotation: 2.5,
  },
  {
    id: "keyboard",
    name: "65% Tactile Keyboard",
    shortLabel: "Keyboard",
    category: "WORKSPACE",
    tagline: "Compact retro-cream deck with muted thocky switches.",
    specs: ["65% Layout", "Tactile", "PBT Keycaps"],
    note: "Small enough to leave room for a real notebook and coffee mug on the desk, satisfying enough to make debugging at 1 AM feel therapeutic.",
    accentColor: "#b85a24",
    rotation: -2,
  },
  {
    id: "coffee",
    name: "Morning Pour-Over",
    shortLabel: "Coffee",
    category: "FUEL",
    tagline: "Washed Ethiopian beans in a speckled stoneware mug.",
    specs: ["V60 Drip", "92°C Water", "Light Roast"],
    note: "First ritual before opening the editor or reviewing PRs. Floral, slightly bright, and always within arm's reach of the keyboard.",
    accentColor: "#92400e",
    rotation: 4,
  },
  {
    id: "notebook",
    name: "Grid Journal & Brass Pen",
    shortLabel: "Journal",
    category: "ANALOG",
    tagline: "5mm dot-grid pocket notebook + weighted brass rollerball.",
    specs: ["5mm Grid", "Solid Brass", "Analog First"],
    note: "Every interaction idea—from the lamp pull cord to the 3D wooden stamp—starts as a messy ink sketch here before touching TypeScript.",
    accentColor: "#166534",
    rotation: -3,
  },
];
