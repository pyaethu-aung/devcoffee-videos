/* =====================================================================
   CHANNEL BRAND — Ant Dev Cafe (@antdevcafe)
   Stills for the channel's profiles, drawn with the catalog style's tokens so the channel art
   matches the videos. Render: `npm run brand` → out/brand/*.png
   ===================================================================== */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {K, KFONT, KSURF} from '../style/catalog';

export const BRAND = {
  name: 'Ant Dev Cafe',
  handle: '@antdevcafe',
  tagline: 'System design & tech, one idea at a time',
} as const;

/**
 * The mark: an ant drawn as a little system diagram — three nodes (head, thorax, abdomen) joined by
 * edges, legs as connectors, antennae ending in blue data dots, and a coffee-bean abdomen. 800 × 800 box.
 */
export const AntMark: React.FC<{size: number; nodeFill?: string}> = ({size, nodeFill = K.ink}) => {
  const ink = K.ink;
  const sw = 26; // stroke width of edges and legs
  const leg = (y0: number, kx: number, ky: number, fx: number, fy: number) => (
    <>
      <polyline points={`400,${y0} ${400 - kx},${ky} ${400 - fx},${fy}`} />
      <polyline points={`400,${y0} ${400 + kx},${ky} ${400 + fx},${fy}`} />
    </>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 800 800">
      <g stroke={ink} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* antennae */}
        <polyline points="372,232 330,150 268,122" />
        <polyline points="428,232 470,150 532,122" />
        {/* legs from the thorax */}
        {leg(378, 120, 318, 190, 262)}
        {leg(392, 140, 392, 214, 410)}
        {leg(404, 120, 470, 176, 548)}
        {/* edges between body nodes */}
        <line x1={400} y1={260} x2={400} y2={560} />
      </g>
      {/* data dots on the antennae */}
      <circle cx={262} cy={120} r={34} fill={K.blue} />
      <circle cx={538} cy={120} r={34} fill={K.blue} />
      {/* body nodes */}
      <circle cx={400} cy={258} r={70} fill={nodeFill} />
      <circle cx={400} cy={392} r={54} fill={nodeFill} />
      {/* abdomen = a coffee bean (the "cafe"), its crease in yellow */}
      <ellipse cx={400} cy={572} rx={104} ry={132} fill={nodeFill} />
      <path d="M 400 456 C 352 520, 448 624, 400 688" stroke={K.yellow} strokeWidth={22} strokeLinecap="round" fill="none" />
    </svg>
  );
};

/** Profile picture, 800 × 800. Every platform crops it to a circle, so the mark stays inside the centre. */
export const Avatar: React.FC = () => (
  <AbsoluteFill style={{background: K.yellow, alignItems: 'center', justifyContent: 'center'}}>
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingTop: 30}}>
      <AntMark size={660} />
    </AbsoluteFill>
  </AbsoluteFill>
);

/**
 * YouTube banner, 2560 × 1440. Phones show only the centre 1546 × 423 (x 507–2053, y 508–931),
 * so the name, mark and tagline live there; the rest is plain grid paper.
 */
export const Banner: React.FC = () => {
  const g = KSURF.grid;
  const glow = (cx: number, cy: number, color: string) => (
    <div style={{position: 'absolute', left: cx - 700, top: cy - 700, width: 1400, height: 1400, borderRadius: '50%',
      background: color, filter: 'blur(160px)', opacity: KSURF.glowOpacity}} />
  );
  return (
    <AbsoluteFill style={{background: K.paper, overflow: 'hidden'}}>
      {glow(500, 300, K.glowBlue)}
      {glow(2150, 1150, K.glowYellow)}
      <AbsoluteFill style={{backgroundImage: `linear-gradient(${g} 1px, transparent 1px), linear-gradient(90deg, ${g} 1px, transparent 1px)`,
        backgroundSize: `${KSURF.gridSize}px ${KSURF.gridSize}px`, backgroundPosition: '40px 40px'}} />

      {/* safe box: x 507–2053, y 508–931 */}
      <div style={{position: 'absolute', left: 560, top: 508, width: 1440, height: 423, display: 'flex',
        alignItems: 'center', gap: 56}}>
        <div style={{width: 360, height: 360, borderRadius: '50%', background: K.yellow, flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: KSURF.shadow}}>
          <AntMark size={300} />
        </div>
        <div>
          <div style={{fontFamily: KFONT.display, fontSize: 150, lineHeight: 1, color: K.ink, whiteSpace: 'nowrap'}}>
            Ant <span style={{position: 'relative', display: 'inline-block'}}>
              <span style={{position: 'absolute', left: -8, right: -8, bottom: 8, height: '42%', background: K.yellow,
                zIndex: 0}} />
              <span style={{position: 'relative'}}>Dev</span>
            </span> Cafe
          </div>
          <div style={{fontFamily: KFONT.ui, fontWeight: 500, fontSize: 54, color: K.mute, marginTop: 26,
            whiteSpace: 'nowrap'}}>{BRAND.tagline}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
