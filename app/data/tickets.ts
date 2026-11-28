import type { TapeColor } from "./home";

export type TicketStubTheme = "boarding" | "concert" | "scenic" | "railway";

export interface TicketStub {
  id: string;
  theme: TicketStubTheme;
  kindLabel: string;
  serialNo: string;
  title: string;
  subtitle: string;
  date: string;
  metaLeft: { label: string; value: string };
  metaRight: { label: string; value: string };
  stubCode: string;
  stampTitle: string;
  stampSub: string;
  backMemory: string;
  rotation: number;
  tapeColor: TapeColor;
  paperBg: string;
  bandBg: string;
  accentColor: string;
}

export const ticketStubs: TicketStub[] = [
  {
    id: "jeju-flight",
    theme: "boarding",
    kindLabel: "BOARDING PASS",
    serialNo: "NO. 0418",
    title: "SZX ✈ CJU",
    subtitle: "Shenzhen → Jeju · Solo Trip",
    date: "APR 2026",
    metaLeft: { label: "SEAT", value: "14A · WINDOW" },
    metaRight: { label: "GATE", value: "T3 · SOLO" },
    stubCode: "14A",
    stampTitle: "JEJU",
    stampSub: "APR 2026",
    backMemory:
      "First solo flight overseas. Stepped off the plane straight into cherry blossoms, impossibly blue water, and eight days along the Olle trails.",
    rotation: -2.8,
    tapeColor: "blue",
    paperBg: "#f8f4e8",
    bandBg: "#dcebf7",
    accentColor: "#23527c",
  },
  {
    id: "eason-concert",
    theme: "concert",
    kindLabel: "ADMIT ONE",
    serialNo: "NO. 0819",
    title: "陈奕迅 · LIVE",
    subtitle: "Encore Night · Sing Along",
    date: "ON REPEAT",
    metaLeft: { label: "SECTION", value: "ROW 08 · SEAT 19" },
    metaRight: { label: "MOOD", value: "FULL VOLUME" },
    stubCode: "ENCORE",
    stampTitle: "LIVE",
    stampSub: "ENCORE",
    backMemory:
      "Singing along with ten thousand strangers in the dark — 「慢慢地迈向听朝，静静地怀念昨日。」",
    rotation: 2.4,
    tapeColor: "pink",
    paperBg: "#fff6e8",
    bandBg: "#f9ded8",
    accentColor: "#b84031",
  },
  {
    id: "gongga-pass",
    theme: "scenic",
    kindLabel: "SCENIC PASS",
    serialNo: "NO. 0627",
    title: "KANGDING → GONGGA",
    subtitle: "Western Sichuan · Snow Peaks",
    date: "JUN 2025",
    metaLeft: { label: "ELEVATION", value: "4,200M" },
    metaRight: { label: "FILM", value: "FUJI · 35MM" },
    stubCode: "4200M",
    stampTitle: "GONGGA",
    stampSub: "JUN 2025",
    backMemory:
      "Thin highland air, endless grasslands, and the moment the clouds parted to reveal Mount Gongga glowing gold. Worth every breath.",
    rotation: -1.8,
    tapeColor: "green",
    paperBg: "#eef4e8",
    bandBg: "#d6e6d4",
    accentColor: "#2d5a42",
  },
  {
    id: "sayram-ticket",
    theme: "railway",
    kindLabel: "EXPRESS STUB",
    serialNo: "NO. 0617",
    title: "SAYRAM · NALATI",
    subtitle: "Xinjiang · Lakes & Spruce",
    date: "JUN 2026",
    metaLeft: { label: "ROUTE", value: "YINING LOOP" },
    metaRight: { label: "MEMORY", value: "SUNRISE PEAK" },
    stubCode: "YINING",
    stampTitle: "XINJIANG",
    stampSub: "JUN 2026",
    backMemory:
      "Woke up to snow-capped peaks outside the guesthouse by Sayram Lake, tall spruce forests, wide green hills — and unforgettable lamb.",
    rotation: 3.1,
    tapeColor: "yellow",
    paperBg: "#fbf2da",
    bandBg: "#f2dfa8",
    accentColor: "#7c4a1d",
  },
];
