import { DIALECT_REGIONS, type DialectRegionId } from './dialects';

export const MAP_VIEWBOX = { width: 280, height: 410 } as const;

export interface MapRegionGeometry {
  id: DialectRegionId;
  path: string;
  lx: number;
  ly: number;
  lines: string[];
}

export const MAP_REGIONS: MapRegionGeometry[] = [
  {
    id: 'seoul',
    path: 'M 58,77 L 72,70 L 85,60 L 103,43 L 108,65 L 116,86 L 123,104 L 129,118 L 114,126 L 95,131 L 75,130 L 69,118 L 72,107 L 66,97 L 59,88 Z',
    lx: 92,
    ly: 93,
    lines: ['首爾', '京畿'],
  },
  {
    id: 'gangwon',
    path: 'M 103,43 L 126,38 L 148,30 L 166,21 L 179,48 L 194,76 L 208,100 L 221,122 L 200,124 L 178,125 L 156,120 L 129,118 L 123,104 L 116,86 L 108,65 Z',
    lx: 152,
    ly: 82,
    lines: ['江原'],
  },
  {
    id: 'chungcheong',
    path: 'M 75,130 L 95,131 L 114,126 L 129,118 L 156,120 L 178,125 L 166,144 L 154,162 L 144,180 L 136,197 L 116,198 L 95,196 L 71,197 L 64,182 L 54,168 L 40,156 L 49,141 L 64,137 Z',
    lx: 106,
    ly: 164,
    lines: ['忠清'],
  },
  {
    id: 'jeolla',
    path: 'M 71,197 L 95,196 L 116,198 L 136,197 L 135,218 L 136,242 L 132,270 L 127,286 L 112,299 L 95,305 L 72,315 L 53,303 L 52,284 L 56,262 L 61,240 L 58,221 L 68,210 Z',
    lx: 95,
    ly: 254,
    lines: ['全羅'],
  },
  {
    id: 'gyeongsang',
    path: 'M 178,125 L 200,124 L 221,122 L 225,156 L 224,186 L 236,199 L 228,225 L 222,250 L 210,271 L 191,284 L 171,291 L 151,283 L 132,270 L 136,242 L 135,218 L 136,197 L 144,180 L 154,162 L 166,144 Z',
    lx: 183,
    ly: 214,
    lines: ['慶尚'],
  },
  {
    id: 'jeju',
    path: 'M 47,378 Q 52,366 73,365 Q 94,365 99,375 Q 95,387 73,388 Q 51,388 47,378 Z',
    lx: 73,
    ly: 380,
    lines: ['濟州'],
  },
];

const REGION_META = new Map(DIALECT_REGIONS.map((r) => [r.id, r]));

export default function KoreaDialectMap({
  selected,
  onSelect,
}: {
  selected: DialectRegionId;
  onSelect: (id: DialectRegionId) => void;
}) {
  return (
    <svg
      className="dialect-map"
      viewBox={`0 0 ${MAP_VIEWBOX.width} ${MAP_VIEWBOX.height}`}
      role="img"
      aria-label="南韓六大方言區互動地圖"
    >
      <text className="map-sea" x={22} y={235} textAnchor="middle" pointerEvents="none">西海</text>
      <text className="map-sea" x={252} y={108} textAnchor="middle" pointerEvents="none">東海</text>
      <text className="map-sea" x={190} y={336} textAnchor="middle" pointerEvents="none">南海</text>

      {MAP_REGIONS.map((r) => {
        const active = r.id === selected;
        const meta = REGION_META.get(r.id)!;
        return (
          <g
            key={r.id}
            className={`map-region-group r-${r.id}${active ? ' on' : ''}`}
            role="button"
            tabIndex={0}
            aria-pressed={active}
            aria-label={`${meta.name}（${meta.cities}）`}
            onClick={() => onSelect(r.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(r.id);
              }
            }}
          >
            <title>{`${meta.name}（${meta.cities}）— ${meta.tag}`}</title>
            {r.id === 'jeju' ? <rect x={38} y={356} width={70} height={42} fill="transparent" /> : null}
            <path className="map-region" d={r.path} />
            <text className="map-label" x={r.lx} y={r.ly} textAnchor="middle" pointerEvents="none">
              {r.lines.length === 2 ? (
                <>
                  <tspan x={r.lx} dy="-0.35em">{r.lines[0]}</tspan>
                  <tspan x={r.lx} dy="1.2em">{r.lines[1]}</tspan>
                </>
              ) : (
                r.lines[0]
              )}
            </text>
          </g>
        );
      })}

      <path className="map-ridge" d="M 164,34 Q 176,72 192,120" pointerEvents="none" />
    </svg>
  );
}
