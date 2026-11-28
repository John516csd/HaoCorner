import type { PhotoAlbum, TapeColor } from "./home";

export type FootprintPinId =
  | "sichuan"
  | "jeju"
  | "xinjiang"
  | "shenzhen"
  | "guangzhou"
  | "zhaoqing";

export type FootprintLabelPosition =
  | "left"
  | "right"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

export interface FootprintPin {
  id: FootprintPinId;
  name: string;
  region: string;
  kind: "album" | "life";
  albumId?: PhotoAlbum["id"];
  date: string;
  coords: string;
  x: number;
  y: number;
  labelPosition: FootprintLabelPosition;
  tapeColor: TapeColor;
  previewImage: string;
  excerpt: string;
  flightArc?: {
    path: string;
    planeX: number;
    planeY: number;
    planeAngle: number;
  };
}

export const ROOTS_TRAIL_PATH =
  "M 348 320 Q 366 304 388 298 Q 408 312 424 336";

export const footprintPins: FootprintPin[] = [
  {
    id: "sichuan",
    name: "Sichuan",
    region: "Kangding · Mount Gongga",
    kind: "album",
    albumId: "sichuan",
    date: "2025-06",
    coords: "30.05°N, 101.96°E",
    x: 278,
    y: 238,
    labelPosition: "bottom-left",
    tapeColor: "green",
    previewImage: "/sichuan/optimized/img-20250626-163332.webp",
    excerpt:
      "First time standing before Mount Gongga and high-altitude grasslands — unreal views (and very real altitude sickness).",
    flightArc: {
      path: "M 424 336 Q 344 252 278 238",
      planeX: 347.5,
      planeY: 269.5,
      planeAngle: -146,
    },
  },
  {
    id: "jeju",
    name: "Jeju",
    region: "Jeju Island, South Korea",
    kind: "album",
    albumId: "jeju",
    date: "2026-04",
    coords: "33.38°N, 126.53°E",
    x: 532,
    y: 256,
    labelPosition: "bottom-right",
    tapeColor: "blue",
    previewImage: "/jeju/optimized/DSCF1514.jpg",
    excerpt:
      "My first solo trip overseas — eight days, one backpack, impossibly blue water, and several Olle coastal trails.",
    flightArc: {
      path: "M 424 336 Q 496 312 532 256",
      planeX: 487,
      planeY: 304,
      planeAngle: -36.5,
    },
  },
  {
    id: "xinjiang",
    name: "Xinjiang",
    region: "Sayram Lake & Nalati",
    kind: "album",
    albumId: "xinjiang",
    date: "2026-06",
    coords: "44.60°N, 81.16°E",
    x: 126,
    y: 124,
    labelPosition: "bottom-right",
    tapeColor: "yellow",
    previewImage: "/xinjiang/optimized/DSCF1820.jpg",
    excerpt:
      "Waking up to snow-capped peaks by Sayram Lake, endless Nalati grasslands, tall spruce forests, and unforgettable lamb.",
    flightArc: {
      path: "M 424 336 Q 280 156 126 124",
      planeX: 277.5,
      planeY: 193,
      planeAngle: -144.6,
    },
  },
  {
    id: "shenzhen",
    name: "Shenzhen",
    region: "Home Base · Street Vibes",
    kind: "album",
    albumId: "street",
    date: "2022 — Now",
    coords: "22.54°N, 114.06°E",
    x: 424,
    y: 336,
    labelPosition: "bottom-right",
    tapeColor: "pink",
    previewImage: "/street-vibe/optimized/DSCF0259.jpg",
    excerpt:
      "Everyday walks in Shenzhen — city light, passing weather, and ordinary frames collected along the way.",
  },
  {
    id: "guangzhou",
    name: "Guangzhou",
    region: "University Years",
    kind: "life",
    date: "2018 — 2022",
    coords: "23.13°N, 113.26°E",
    x: 388,
    y: 298,
    labelPosition: "top-right",
    tapeColor: "blue",
    previewImage: "/images/university-graduation.jpg",
    excerpt:
      "Four years of Software Engineering in Tianhe — late-night debugging, campus walks, and finding my craft.",
  },
  {
    id: "zhaoqing",
    name: "Zhaoqing",
    region: "Hometown Roots",
    kind: "life",
    date: "2000 — 2018",
    coords: "23.05°N, 112.46°E",
    x: 348,
    y: 320,
    labelPosition: "left",
    tapeColor: "yellow",
    previewImage: "/images/childhood-zhaoqing.jpg",
    excerpt:
      "Where the story began — eighteen years of hometown warmth and the first spark to look further.",
  },
];
