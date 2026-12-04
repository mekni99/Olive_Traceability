/* Precision SVG security layers — perimeter micro-typography, corner clasps,
   taille-douce Chemlali olive branch watermark, and the hidden UV 365 nm layer. */

export function SvgSecurityLayers({ sha256 }: { sha256: string }) {
  const microLine =
    "UE 2018/848 • USDA ORGANIC • CCPB TN-BIO-008 • LOT L.BIO.26001 • SFAX TUNISIE • AUTHENTIQUE • ".repeat(
      4,
    );

  return (
    <>
      {/* LAYER E & F — daylight micro-print border + olive branch */}
      <div className="svg-daylight-layer layer-highlight-border pointer-events-none absolute inset-0 z-10 overflow-hidden">
        <svg
          viewBox="0 0 1200 680"
          preserveAspectRatio="none"
          className="h-full w-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <path id="perimTop" d="M 38 14 L 1162 14" />
            <path id="perimBot" d="M 1162 668 L 38 668" />
          </defs>

          <rect
            x="8"
            y="8"
            width="1184"
            height="664"
            rx="10"
            fill="none"
            stroke="#B08D44"
            strokeWidth="0.9"
            strokeOpacity="0.55"
          />
          <rect
            x="14"
            y="14"
            width="1172"
            height="652"
            rx="7"
            fill="none"
            stroke="#132A1E"
            strokeWidth="0.55"
            strokeOpacity="0.28"
          />

          <g stroke="#B08D44" strokeWidth="1.35" fill="none" opacity="0.8">
            <path d="M 8 34 L 8 8 L 34 8 M 14 28 L 14 14 L 28 14" />
            <path d="M 1192 34 L 1192 8 L 1166 8 M 1186 28 L 1186 14 L 1172 14" />
            <path d="M 8 646 L 8 672 L 34 672 M 14 652 L 14 666 L 28 666" />
            <path d="M 1192 646 L 1192 672 L 1166 672 M 1186 652 L 1186 666 L 1172 666" />
          </g>

          <text
            fill="#132A1E"
            fillOpacity="0.34"
            fontSize="6.1"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="1.15"
          >
            <textPath href="#perimTop">{microLine}</textPath>
          </text>
          <text
            fill="#132A1E"
            fillOpacity="0.34"
            fontSize="6.1"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="1.15"
          >
            <textPath href="#perimBot">{microLine}</textPath>
          </text>

          <g
            transform="translate(505, 195) scale(1.22)"
            fill="none"
            stroke="#132A1E"
            strokeOpacity="0.09"
            strokeLinecap="round"
          >
            <path d="M 18 228 C 68 176, 122 122, 212 36" strokeWidth="1.8" />
            <path
              d="M 68 176 C 34 152, 34 114, 68 96 C 90 118, 92 152, 68 176 Z"
              strokeWidth="1.2"
            />
            <path
              d="M 68 174 L 68 102 M 58 142 L 68 134 M 56 126 L 68 118 M 78 144 L 68 136"
              strokeWidth="0.65"
            />
            <path
              d="M 112 134 C 142 156, 178 146, 188 112 C 158 96, 128 106, 112 134 Z"
              strokeWidth="1.2"
            />
            <path
              d="M 116 132 L 182 114 M 140 132 L 148 122 M 156 128 L 164 118"
              strokeWidth="0.65"
            />
            <path
              d="M 142 102 C 116 74, 120 42, 150 28 C 172 48, 170 78, 142 102 Z"
              strokeWidth="1.2"
            />
            <path d="M 143 98 L 149 34 M 136 74 L 146 66 M 156 64 L 147 56" strokeWidth="0.65" />
            <path
              d="M 176 70 C 204 78, 228 62, 232 34 C 206 28, 184 44, 176 70 Z"
              strokeWidth="1.1"
            />
            <ellipse
              cx="94"
              cy="154"
              rx="11"
              ry="15"
              transform="rotate(-18 94 154)"
              strokeWidth="1.3"
            />
            <path
              d="M 88 146 C 90 154, 94 160, 98 164 M 92 143 C 95 151, 98 157, 102 160"
              strokeWidth="0.6"
            />
            <ellipse
              cx="134"
              cy="96"
              rx="9.5"
              ry="13"
              transform="rotate(24 134 96)"
              strokeWidth="1.2"
            />
            <path d="M 130 89 C 132 96, 134 101, 138 104" strokeWidth="0.6" />
          </g>
        </svg>
      </div>

      {/* LAYER G — UV 365 nm hidden watermark */}
      <div className="svg-uv-layer pointer-events-none absolute inset-0 z-10 overflow-hidden">
        <svg
          viewBox="0 0 1200 680"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <filter id="uvNeon" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="2.8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <g transform="translate(600, 325) rotate(-13)" filter="url(#uvNeon)" opacity="0.34">
            <text
              x="0"
              y="0"
              textAnchor="middle"
              fill="#38BDF8"
              fontSize="44"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="6"
            >
              L.BIO.26001 • AUTHENTIQUE • SFAX
            </text>
            <text
              x="0"
              y="40"
              textAnchor="middle"
              fill="#34D399"
              fontSize="16"
              fontWeight="600"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="4"
            >
              UV 365 nm VERIFIED • {sha256.slice(0, 28).toUpperCase()}
            </text>
          </g>
        </svg>
      </div>
    </>
  );
}
