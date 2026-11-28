import React from "react";

export type StampPreset = {
  id: string;
  label: string;
  shortLabel: string;
  inkDay: string;
  inkNight: string;
  width: number;
  height: number;
  renderSvg: (color: string, uid: string) => React.ReactNode;
};

function buildPostageStampPath(
  width: number,
  height: number,
  margin: number,
  notchRadius: number,
  step: number
): string {
  const left = margin;
  const right = width - margin;
  const top = margin;
  const bottom = height - margin;
  const innerW = right - left;
  const innerH = bottom - top;

  const cols = Math.max(2, Math.floor((innerW - notchRadius * 2) / step));
  const rows = Math.max(2, Math.floor((innerH - notchRadius * 2) / step));
  const dx = innerW / cols;
  const dy = innerH / rows;

  const parts: string[] = [`M ${left.toFixed(1)} ${top.toFixed(1)}`];

  // Top edge (left -> right), inward semicircular perforations
  for (let i = 0; i < cols; i++) {
    const cx = left + (i + 0.5) * dx;
    const x1 = cx - notchRadius;
    const x2 = cx + notchRadius;
    parts.push(`L ${x1.toFixed(1)} ${top.toFixed(1)}`);
    parts.push(
      `A ${notchRadius} ${notchRadius} 0 0 0 ${x2.toFixed(1)} ${top.toFixed(1)}`
    );
  }
  parts.push(`L ${right.toFixed(1)} ${top.toFixed(1)}`);

  // Right edge (top -> bottom)
  for (let i = 0; i < rows; i++) {
    const cy = top + (i + 0.5) * dy;
    const y1 = cy - notchRadius;
    const y2 = cy + notchRadius;
    parts.push(`L ${right.toFixed(1)} ${y1.toFixed(1)}`);
    parts.push(
      `A ${notchRadius} ${notchRadius} 0 0 0 ${right.toFixed(1)} ${y2.toFixed(1)}`
    );
  }
  parts.push(`L ${right.toFixed(1)} ${bottom.toFixed(1)}`);

  // Bottom edge (right -> left)
  for (let i = cols - 1; i >= 0; i--) {
    const cx = left + (i + 0.5) * dx;
    const x1 = cx + notchRadius;
    const x2 = cx - notchRadius;
    parts.push(`L ${x1.toFixed(1)} ${bottom.toFixed(1)}`);
    parts.push(
      `A ${notchRadius} ${notchRadius} 0 0 0 ${x2.toFixed(1)} ${bottom.toFixed(1)}`
    );
  }
  parts.push(`L ${left.toFixed(1)} ${bottom.toFixed(1)}`);

  // Left edge (bottom -> top)
  for (let i = rows - 1; i >= 0; i--) {
    const cy = top + (i + 0.5) * dy;
    const y1 = cy + notchRadius;
    const y2 = cy - notchRadius;
    parts.push(`L ${left.toFixed(1)} ${y1.toFixed(1)}`);
    parts.push(
      `A ${notchRadius} ${notchRadius} 0 0 0 ${left.toFixed(1)} ${y2.toFixed(1)}`
    );
  }

  parts.push("Z");
  return parts.join(" ");
}

const POSTAGE_STAMP_PATH = buildPostageStampPath(142, 94, 4, 2.4, 9.2);

export const STAMP_PRESETS: StampPreset[] = [
  {
    id: "approved",
    label: "Good Vibes",
    shortLabel: "Vibes",
    inkDay: "#bd3830",
    inkNight: "#f28b82",
    width: 124,
    height: 124,
    renderSvg: (color, uid) => {
      const topArcId = `gv-top-${uid}`;
      const botArcId = `gv-bot-${uid}`;
      const gradId = `gv-grad-${uid}`;
      const maskId = `gv-mask-${uid}`;

      return (
        <svg
          width="124"
          height="124"
          viewBox="0 0 124 124"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={color} stopOpacity="0.96" />
              <stop offset="55%" stopColor={color} stopOpacity="0.88" />
              <stop offset="100%" stopColor={color} stopOpacity="0.78" />
            </linearGradient>
            {/* Top semicircle clockwise for upper curved text */}
            <path id={topArcId} d="M 20,62 A 42,42 0 1,1 104,62" />
            {/* Bottom semicircle counter-clockwise for upright lower curved text */}
            <path id={botArcId} d="M 16,62 A 46,46 0 0,0 108,62" />
            {/* Mask to knock out outer rings cleanly behind diagonal banner */}
            <mask id={maskId}>
              <rect width="124" height="124" fill="white" />
              <g transform="rotate(-11 62 62)">
                <rect x="6" y="48.5" width="112" height="27" rx="3" fill="black" />
              </g>
            </mask>
          </defs>

          <g mask={`url(#${maskId})`} stroke={`url(#${gradId})`}>
            {/* Serrated outer postal seal */}
            <circle
              cx="62"
              cy="62"
              r="57"
              strokeWidth="2.4"
              strokeDasharray="2.2 2.4"
            />
            <circle cx="62" cy="62" r="52.5" strokeWidth="1.9" />
            <circle cx="62" cy="62" r="35" strokeWidth="1.15" />

            {/* Curved upper & lower seal lettering */}
            <text
              fill={`url(#${gradId})`}
              stroke="none"
              fontSize="7.4"
              fontWeight="800"
              fontFamily="monospace"
              letterSpacing="1.8"
            >
              <textPath
                href={`#${topArcId}`}
                startOffset="50%"
                textAnchor="middle"
              >
                ✦ CHENHAO&apos;S CORNER ✦
              </textPath>
            </text>
            <text
              fill={`url(#${gradId})`}
              stroke="none"
              fontSize="7.1"
              fontWeight="700"
              fontFamily="monospace"
              letterSpacing="1.6"
            >
              <textPath
                href={`#${botArcId}`}
                startOffset="50%"
                textAnchor="middle"
              >
                SHENZHEN · EST. 2022
              </textPath>
            </text>

            {/* 4-point sparkles inside inner medallion */}
            <path
              d="M62 33 L63.6 37.4 L68 39 L63.6 40.6 L62 45 L60.4 40.6 L56 39 L60.4 37.4 Z"
              fill={`url(#${gradId})`}
              stroke="none"
            />
            <path
              d="M62 79 L63.2 82.2 L66.4 83.4 L63.2 84.6 L62 87.8 L60.8 84.6 L57.6 83.4 L60.8 82.2 Z"
              fill={`url(#${gradId})`}
              stroke="none"
            />
          </g>

          {/* Angled vintage ribbon banner across the seal */}
          <g transform="rotate(-11 62 62)">
            <rect
              x="7"
              y="49.5"
              width="110"
              height="25"
              rx="2.5"
              stroke={`url(#${gradId})`}
              strokeWidth="2.1"
            />
            <rect
              x="10"
              y="52"
              width="104"
              height="20"
              rx="1.5"
              stroke={`url(#${gradId})`}
              strokeWidth="0.9"
            />
            <text
              x="62"
              y="64.5"
              textAnchor="middle"
              fill={`url(#${gradId})`}
              fontSize="12.5"
              fontWeight="900"
              fontFamily="Georgia, serif"
              letterSpacing="1.6"
            >
              GOOD VIBES
            </text>
            <text
              x="62"
              y="70.2"
              textAnchor="middle"
              fill={`url(#${gradId})`}
              fontSize="5.2"
              fontWeight="700"
              fontFamily="monospace"
              letterSpacing="2.2"
            >
              • APPROVED •
            </text>
          </g>
        </svg>
      );
    },
  },
  {
    id: "mountain",
    label: "Snow Peak",
    shortLabel: "Peak",
    inkDay: "#1f6862",
    inkNight: "#79cfc4",
    width: 148,
    height: 90,
    renderSvg: (color, uid) => {
      const gradId = `mt-grad-${uid}`;
      return (
        <svg
          width="148"
          height="90"
          viewBox="0 0 148 90"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={color} stopOpacity="0.95" />
              <stop offset="100%" stopColor={color} stopOpacity="0.78" />
            </linearGradient>
          </defs>

          {/* Expedition pass double frame with notched corners */}
          <path
            d="M11 4 H137 L144 11 V79 L137 86 H11 L4 79 V11 Z"
            stroke={`url(#${gradId})`}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect
            x="8"
            y="8"
            width="132"
            height="74"
            rx="2"
            stroke={`url(#${gradId})`}
            strokeWidth="0.95"
          />

          {/* Sun arc & distant cloud lines */}
          <path
            d="M95 31 A 11 11 0 0 1 115 27"
            stroke={`url(#${gradId})`}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M19 23 H34 M24 27 H31 M117 20 H130"
            stroke={`url(#${gradId})`}
            strokeWidth="1.1"
            strokeLinecap="round"
          />

          {/* Layered alpine peaks */}
          <path
            d="M14 57 L41 21 L60 44 L76 26 L104 57"
            stroke={`url(#${gradId})`}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Snow cap contours */}
          <path
            d="M33 31.5 L38 35 L42.5 31 L46 34.5 L49.5 32 M69.5 33.5 L74 36 L77.5 33 L81 35.5"
            stroke={`url(#${gradId})`}
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Linocut shadow hatch lines on right slopes */}
          <path
            d="M41 21 V57 M45 27 L42 57 M49 32 L46 57 M53 37 L50 57 M76 26 V57 M81 32 L78 57 M86 38 L83 57 M91 44 L89 57"
            stroke={`url(#${gradId})`}
            strokeWidth="1"
            strokeLinecap="round"
          />
          {/* Secondary foreground ridge */}
          <path
            d="M94 57 L114 37 L134 57"
            stroke={`url(#${gradId})`}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M114 37 V57 M119 42 L117 57 M124 47 L122 57"
            stroke={`url(#${gradId})`}
            strokeWidth="0.95"
          />

          {/* Expedition badge & coordinates */}
          <line
            x1="13"
            y1="57"
            x2="135"
            y2="57"
            stroke={`url(#${gradId})`}
            strokeWidth="1.3"
          />
          <text
            x="74"
            y="68.5"
            textAnchor="middle"
            fill={`url(#${gradId})`}
            fontSize="9.5"
            fontWeight="800"
            fontFamily="monospace"
            letterSpacing="1.8"
          >
            EXPEDITION PASS
          </text>
          <text
            x="74"
            y="77.5"
            textAnchor="middle"
            fill={`url(#${gradId})`}
            fontSize="6.8"
            fontWeight="700"
            fontFamily="monospace"
            letterSpacing="1.4"
          >
            30°03&apos;N · GONGGA · 4298M
          </text>
        </svg>
      );
    },
  },
  {
    id: "vinyl",
    label: "Vinyl Club",
    shortLabel: "Vinyl",
    inkDay: "#2b4380",
    inkNight: "#9ab4f5",
    width: 124,
    height: 124,
    renderSvg: (color, uid) => {
      const topArcId = `vc-top-${uid}`;
      const botArcId = `vc-bot-${uid}`;
      const gradId = `vc-grad-${uid}`;

      return (
        <svg
          width="124"
          height="124"
          viewBox="0 0 124 124"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id={gradId} x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor={color} stopOpacity="0.96" />
              <stop offset="100%" stopColor={color} stopOpacity="0.8" />
            </linearGradient>
            <path id={topArcId} d="M 15,62 A 47,47 0 1,1 109,62" />
            <path id={botArcId} d="M 12,62 A 50,50 0 0,0 112,62" />
          </defs>

          {/* Outer record-shop stamp ring */}
          <circle
            cx="62"
            cy="62"
            r="57"
            stroke={`url(#${gradId})`}
            strokeWidth="2.3"
          />
          <circle
            cx="62"
            cy="62"
            r="41.5"
            stroke={`url(#${gradId})`}
            strokeWidth="1.5"
          />

          {/* Curved Jazz-Kissa lettering */}
          <text
            fill={`url(#${gradId})`}
            fontSize="7"
            fontWeight="800"
            fontFamily="monospace"
            letterSpacing="1.4"
          >
            <textPath
              href={`#${topArcId}`}
              startOffset="50%"
              textAnchor="middle"
            >
              HAO VINYL ROOM · CLUB
            </textPath>
          </text>
          <text
            fill={`url(#${gradId})`}
            fontSize="6.7"
            fontWeight="700"
            fontFamily="monospace"
            letterSpacing="1.5"
          >
            <textPath
              href={`#${botArcId}`}
              startOffset="50%"
              textAnchor="middle"
            >
              33⅓ RPM · STEREO HI-FI
            </textPath>
          </text>

          {/* Concentric broken groove arcs */}
          <circle
            cx="62"
            cy="62"
            r="35.5"
            stroke={`url(#${gradId})`}
            strokeWidth="1"
            strokeDasharray="32 10 22 14"
          />
          <circle
            cx="62"
            cy="62"
            r="30.5"
            stroke={`url(#${gradId})`}
            strokeWidth="0.95"
            strokeDasharray="24 12 40 10"
          />
          <circle
            cx="62"
            cy="62"
            r="25.5"
            stroke={`url(#${gradId})`}
            strokeWidth="0.95"
            strokeDasharray="18 8 28 12"
          />

          {/* Subtle stylized tonearm silhouette on upper-right */}
          <circle
            cx="94"
            cy="34"
            r="3.2"
            stroke={`url(#${gradId})`}
            strokeWidth="1.4"
            fill="none"
          />
          <path
            d="M93.5 37 L87 57 L80 65"
            stroke={`url(#${gradId})`}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="77.5"
            y="63.5"
            width="4.5"
            height="3"
            rx="0.6"
            transform="rotate(-40 79.5 65)"
            fill={`url(#${gradId})`}
          />

          {/* Center label & spindle */}
          <circle
            cx="62"
            cy="62"
            r="19.5"
            stroke={`url(#${gradId})`}
            strokeWidth="1.6"
          />
          <circle
            cx="62"
            cy="62"
            r="4.2"
            stroke={`url(#${gradId})`}
            strokeWidth="1.6"
          />
          <text
            x="62"
            y="52.5"
            textAnchor="middle"
            fill={`url(#${gradId})`}
            fontSize="6.4"
            fontWeight="800"
            fontFamily="monospace"
            letterSpacing="1"
          >
            SIDE A
          </text>
          <text
            x="62"
            y="74.5"
            textAnchor="middle"
            fill={`url(#${gradId})`}
            fontSize="5.8"
            fontWeight="700"
            fontFamily="monospace"
            letterSpacing="1"
          >
            NO. 010
          </text>
        </svg>
      );
    },
  },
  {
    id: "camera",
    label: "35mm Film",
    shortLabel: "Film",
    inkDay: "#b55220",
    inkNight: "#f2aa79",
    width: 150,
    height: 88,
    renderSvg: (color, uid) => {
      const gradId = `fm-grad-${uid}`;
      return (
        <svg
          width="150"
          height="88"
          viewBox="0 0 150 88"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={color} stopOpacity="0.96" />
              <stop offset="100%" stopColor={color} stopOpacity="0.8" />
            </linearGradient>
          </defs>

          {/* 35mm contact sheet outer frame */}
          <rect
            x="3"
            y="3"
            width="144"
            height="82"
            rx="3.5"
            stroke={`url(#${gradId})`}
            strokeWidth="2.2"
          />
          <line
            x1="5"
            y1="18"
            x2="145"
            y2="18"
            stroke={`url(#${gradId})`}
            strokeWidth="1"
          />
          <line
            x1="5"
            y1="70"
            x2="145"
            y2="70"
            stroke={`url(#${gradId})`}
            strokeWidth="1"
          />

          {/* Crisp rounded film sprocket perforations */}
          {[10, 26, 42, 58, 74, 90, 106, 122, 134].map((x) => (
            <React.Fragment key={x}>
              <rect
                x={x}
                y="7.5"
                width="7.5"
                height="6.5"
                rx="1.5"
                stroke={`url(#${gradId})`}
                strokeWidth="1.25"
              />
              <rect
                x={x}
                y="74"
                width="7.5"
                height="6.5"
                rx="1.5"
                stroke={`url(#${gradId})`}
                strokeWidth="1.25"
              />
            </React.Fragment>
          ))}

          {/* Multi-blade shutter iris on the left */}
          <g transform="translate(33, 44)">
            <circle r="17" stroke={`url(#${gradId})`} strokeWidth="1.8" />
            <circle r="13.5" stroke={`url(#${gradId})`} strokeWidth="0.95" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <line
                key={deg}
                x1="-3"
                y1="-6.5"
                x2="11"
                y2="-6.5"
                stroke={`url(#${gradId})`}
                strokeWidth="1.25"
                strokeLinecap="round"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle r="5.2" stroke={`url(#${gradId})`} strokeWidth="1.4" />
          </g>

          {/* Vertical divider */}
          <line
            x1="58"
            y1="23"
            x2="58"
            y2="65"
            stroke={`url(#${gradId})`}
            strokeWidth="1"
            strokeDasharray="2 2"
          />

          {/* Right typographic lockup */}
          <text
            x="66"
            y="34"
            fill={`url(#${gradId})`}
            fontSize="6.6"
            fontWeight="700"
            fontFamily="monospace"
            letterSpacing="1.6"
          >
            FUJIFILM · NC
          </text>
          <text
            x="66"
            y="49.5"
            fill={`url(#${gradId})`}
            fontSize="12.5"
            fontWeight="900"
            fontFamily="Georgia, serif"
            letterSpacing="1"
          >
            CAPTURED
          </text>
          <text
            x="66"
            y="61.5"
            fill={`url(#${gradId})`}
            fontSize="7.4"
            fontWeight="700"
            fontFamily="monospace"
            letterSpacing="1.2"
          >
            36 EXP · ▸ 24A
          </text>
        </svg>
      );
    },
  },
  {
    id: "visited",
    label: "Visited",
    shortLabel: "Visited",
    inkDay: "#82345a",
    inkNight: "#e497bc",
    width: 142,
    height: 94,
    renderSvg: (color, uid) => {
      const gradId = `vs-grad-${uid}`;
      return (
        <svg
          width="142"
          height="94"
          viewBox="0 0 142 94"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={color} stopOpacity="0.96" />
              <stop offset="100%" stopColor={color} stopOpacity="0.79" />
            </linearGradient>
          </defs>

          {/* True serrated postage-stamp perimeter */}
          <path
            d={POSTAGE_STAMP_PATH}
            stroke={`url(#${gradId})`}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <rect
            x="11.5"
            y="11.5"
            width="119"
            height="71"
            stroke={`url(#${gradId})`}
            strokeWidth="1.25"
          />
          <rect
            x="14.5"
            y="14.5"
            width="113"
            height="65"
            stroke={`url(#${gradId})`}
            strokeWidth="0.75"
            strokeDasharray="3 2"
          />

          {/* Wavy postal cancellation killer bars on upper right */}
          <path
            d="M96 20 Q106 16 116 20 T134 20 M96 25 Q106 21 116 25 T134 25 M96 30 Q106 26 116 30 T134 30"
            stroke={`url(#${gradId})`}
            strokeWidth="1.15"
            strokeLinecap="round"
          />

          {/* Botanical heart crest */}
          <path
            d="M71 28 C68.8 24.4, 63 24.8, 63 29.3 C63 33.1, 71 38, 71 38 C71 38, 79 33.1, 79 29.3 C79 24.8, 73.2 24.4, 71 28 Z"
            stroke={`url(#${gradId})`}
            strokeWidth="1.55"
            strokeLinejoin="round"
          />
          <path
            d="M52 33 Q56 29 60 33 M82 33 Q86 29 90 33"
            stroke={`url(#${gradId})`}
            strokeWidth="1.1"
            strokeLinecap="round"
          />

          {/* Bold editorial title */}
          <text
            x="71"
            y="57.5"
            textAnchor="middle"
            fill={`url(#${gradId})`}
            fontSize="15.5"
            fontWeight="900"
            fontFamily="Georgia, serif"
            letterSpacing="3"
          >
            VISITED
          </text>
          <text
            x="71"
            y="71"
            textAnchor="middle"
            fill={`url(#${gradId})`}
            fontSize="7"
            fontWeight="700"
            fontFamily="monospace"
            letterSpacing="1.3"
          >
            DIGITAL JOURNAL · 2026
          </text>
        </svg>
      );
    },
  },
];

export function getStampPreset(id: string): StampPreset {
  return STAMP_PRESETS.find((preset) => preset.id === id) ?? STAMP_PRESETS[0];
}
