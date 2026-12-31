import { CaretDown, Check, Horse, PushPin } from '@phosphor-icons/react/ssr';
import { experience } from '@/lib/content';
import { AgentLayers, ArcMove, BlockTower, MarbleRun, PhotoPrinter } from './SundialArt';

// Small paper objects for the left space of a RelatedCard. Each is plain
// markup and CSS: still at rest, with one soft motion while the card is
// hovered (fine pointers only) or focused from the keyboard. Styles are
// `.ra-*` in related-art.css, loaded once by the root layout.

const Lines = ({ count, className = 'ra-line' }) =>
  Array.from({ length: count }, (_, i) => <span key={i} className={className} style={{ '--i': i }} />);

// Musing: a note; the sheet under it tips out at the top left and the lines
// write themselves.
export function WritingNote() {
  return (
    <span className="ra ra-note">
      <span className="ra-sheet ra-note-back" />
      <span className="ra-sheet ra-note-front">
        <span className="ra-note-head">
          <span className="ra-hash">#</span>
          <span className="ra-note-title" />
        </span>
        <Lines count={4} className="ra-line ra-write" />
      </span>
    </span>
  );
}

// Musing (Mnemonic signages): a car-park pillar whose letter sign turns over
// to its picture.
export function PillarSign() {
  return (
    <span className="ra ra-pillar">
      <span className="ra-pillar-post" />
      <span className="ra-sign">
        <span className="ra-sign-face ra-sign-front">H</span>
        <span className="ra-sign-face ra-sign-back">
          <Horse weight="duotone" />
        </span>
      </span>
    </span>
  );
}

// Musing (365 days of drawing): a window onto the drawing wall, kept as
// plain as the note: three columns of small paper tiles, each with a tiny line
// drawing, running edge to edge. On hover the columns drift past each other,
// the way the wall moves when dragged.
const DOODLES = {
  sun: 'M13 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0M10 3.5v1.6M10 14.9v1.6M3.5 10h1.6M14.9 10h1.6',
  mountain: 'M3 15l4.6-6.2q.4-.5.8 0L11 12l1.6-2q.4-.5.8 0L17 15',
  wave: 'M3 11q2.3-3 4.6 0t4.6 0t4.6 0',
  tree: 'M13.5 8a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0M10 11.5V16',
  moon: 'M12 4.5a5.5 5.5 0 1 0 3.6 9.3A4.6 4.6 0 0 1 12 4.5Z',
  house: 'M4.5 16V9.6L10 5.5l5.5 4.1V16ZM8.6 16v-3.4h2.8V16',
  leaf: 'M5 15C5 8.5 8.8 4.5 15 4.5c0 6-3.9 10.5-10 10.5ZM5 15l5.5-5.5',
  cloud: 'M6.2 14h7.6a2.8 2.8 0 0 0 .2-5.6a4 4 0 0 0-7.6 1A2.3 2.3 0 0 0 6.2 14Z',
  face: 'M15 10a5 5 0 1 1-10 0a5 5 0 1 1 10 0M8.2 9v.4M11.8 9v.4M8.2 12q1.8 1.3 3.6 0',
  flower: 'M12 7.5a2 2 0 1 1-4 0a2 2 0 1 1 4 0M10 9.5V16M10 13.4q-2.4-1.3-3.6.4M10 13.4q2.4-1.3 3.6.4',
  star: 'M10 4.2l1.7 3.6 3.9.5-2.9 2.7.8 3.9L10 13l-3.5 1.9.8-3.9-2.9-2.7 3.9-.5Z',
  bird: 'M4 10.5q3-3 6 0q3-3 6 0',
};
// Each tile: a doodle and its shape (tall, square or wide).
const SLICE = [
  [['tree', 'tall'], ['wave', 'wide'], ['moon', 'square'], ['house', 'tall'], ['bird', 'wide']],
  [['cloud', 'wide'], ['face', 'square'], ['mountain', 'tall'], ['star', 'square'], ['leaf', 'tall']],
  [['flower', 'tall'], ['sun', 'square'], ['bird', 'wide'], ['tree', 'square'], ['wave', 'tall']],
];
// Case study (Hypersonix work): the same wall, with the kinds of work done
// there: charts, reports, onboarding steps, design system pieces.

export const DrawingWallSlice = () => <TileWall columns={SLICE} />;

// Case study (Hypersonix): the same drifting wall, in two columns of larger
// tiles, each a tiny drawn screen from the work there: charts, a report page,
// a KPI, a table, onboarding steps, the design system's swatches and toggles,
// drag-and-drop modules and search. Greys with a touch of green.
const VIEWBOX = { wide: '0 0 40 30', square: '0 0 36 36', tall: '0 0 30 40' };

const SCENES = {
  bars: (
    <>
      <rect className="w-dk" x="6" y="6" width="12" height="2.5" rx="1" />
      {[[7, 9], [12.5, 14], [18, 7], [23.5, 17], [29, 12]].map(([x, h], i) => (
        <rect key={x} className={i === 3 ? 'w-gr' : 'w-ln'} x={x} y={29 - h} width="3.6" height={h} rx="0.8" />
      ))}
      <rect className="w-ln" x="6" y="29.6" width="27" height="0.8" />
    </>
  ),
  line: (
    <>
      <rect className="w-dk" x="5" y="5" width="10" height="2.5" rx="1" />
      <path className="w-gr-lt" d="M5 24 11 18l6 2 6-7 6 2 6-6v16H5Z" />
      <path className="w-gr-st" d="M5 24 11 18l6 2 6-7 6 2 6-6" />
      <circle className="w-gr" cx="35" cy="9" r="1.6" />
    </>
  ),
  doc: (
    <>
      <rect className="w-dk" x="5" y="5" width="14" height="3" rx="1" />
      <rect className="w-lt" x="5" y="11" width="20" height="10" rx="1.5" />
      <path className="w-ln-st" d="m8 19 4-4 3 3 2-2 5 3" />
      {[[24, 20], [28, 17], [32, 12]].map(([y, w]) => (
        <rect key={y} className="w-ln" x="5" y={y} width={w} height="1.8" rx="0.9" />
      ))}
    </>
  ),
  kpi: (
    <>
      <rect className="w-ln" x="5" y="5" width="10" height="2" rx="1" />
      <rect className="w-dk" x="5" y="10" width="16" height="5" rx="1" />
      <rect className="w-gr" x="23.5" y="11" width="7" height="3" rx="1.5" />
      <path className="w-ln-st" d="m5 24 5-3 4 2 5-5 4 1 6-4 6 2" />
    </>
  ),
  donut: (
    <>
      <circle className="w-ring" cx="13" cy="18" r="7" />
      <circle className="w-ring-gr" cx="13" cy="18" r="7" pathLength="100" />
      {[13, 18, 23].map((y, i) => (
        <g key={y}>
          <circle className={i === 0 ? 'w-gr' : 'w-ln'} cx="25" cy={y + 1} r="1.2" />
          <rect className="w-ln" x="27.5" y={y} width="5" height="2" rx="1" />
        </g>
      ))}
    </>
  ),
  table: (
    <>
      <rect className="w-lt" x="4" y="5" width="32" height="4.5" rx="1" />
      {[13, 18.5, 24].map((y) => (
        <g key={y}>
          <rect className="w-ln" x="5.5" y={y} width="8" height="1.8" rx="0.9" />
          <rect className="w-ln" x="16" y={y} width="10" height="1.8" rx="0.9" />
          <rect className={y === 18.5 ? 'w-gr' : 'w-ln'} x="29" y={y} width="5.5" height="1.8" rx="0.9" />
          <rect className="w-lt" x="4" y={y + 3.4} width="32" height="0.6" />
        </g>
      ))}
    </>
  ),
  steps: (
    <>
      <rect className="w-ln" x="7.6" y="12" width="0.8" height="5" />
      <rect className="w-ln" x="7.6" y="23" width="0.8" height="5" />
      {[9, 20, 31].map((y, i) => (
        <g key={y}>
          <circle className={i < 2 ? 'w-gr' : 'w-ring-thin'} cx="8" cy={y} r="3" />
          {i < 2 && <path className="w-check" d={`M6.6 ${y}l.9.9 1.9-1.9`} />}
          <rect className={i < 2 ? 'w-dk' : 'w-ln'} x="14" y={y - 1} width={[11, 9, 10][i]} height="2" rx="1" />
        </g>
      ))}
    </>
  ),
  swatches: (
    <>
      {['w-gr', 'w-dk', 'w-ln', 'w-warm', 'w-cool', 'w-lt'].map((c, i) => (
        <rect key={c} className={c} x={5 + (i % 3) * 9.5} y={6 + Math.floor(i / 3) * 9.5} width="7.5" height="7.5" rx="1.6" />
      ))}
      <rect className="w-dk" x="5" y="26.5" width="12" height="3.5" rx="1" />
      <rect className="w-ln" x="19.5" y="27.3" width="10" height="2" rx="1" />
    </>
  ),
  toggle: (
    <>
      <rect className="w-gr" x="5" y="5.5" width="9" height="5" rx="2.5" />
      <circle className="w-knob" cx="11.5" cy="8" r="1.7" />
      <rect className="w-ln" x="17" y="7" width="15" height="2" rx="1" />
      <rect className="w-ln" x="5" y="14" width="9" height="5" rx="2.5" />
      <circle className="w-knob" cx="7.5" cy="16.5" r="1.7" />
      <rect className="w-ln" x="17" y="15.5" width="11" height="2" rx="1" />
      <rect className="w-field" x="5" y="22.5" width="30" height="4.5" rx="1.2" />
    </>
  ),
  modules: (
    <>
      <rect className="w-drop" x="4" y="5" width="22" height="14" rx="2" />
      <rect className="w-lt" x="7" y="8" width="7" height="8" rx="1" />
      <g transform="rotate(-6 17 27)">
        <rect className="w-block" x="9" y="23" width="16" height="8" rx="1.5" />
        <rect className="w-ln" x="11.5" y="26" width="8" height="1.8" rx="0.9" />
      </g>
      <path className="w-cursor" d="M20 29.5v6.2l1.7-1.6 1.2 2.6 1.2-.5-1.2-2.6 2.3-.1Z" />
    </>
  ),
  search: (
    <>
      <rect className="w-field" x="4" y="4.5" width="32" height="6" rx="3" />
      <circle className="w-ln-st" cx="8" cy="7.5" r="1.5" />
      <path className="w-ln-st" d="m9.1 8.6 1.2 1.2" />
      <rect className="w-dk" x="12" y="6.6" width="10" height="1.8" rx="0.9" />
      {[15, 20, 25].map((y, i) => (
        <g key={y}>
          <rect className={i === 0 ? 'w-gr' : 'w-lt'} x="5" y={y - 0.5} width="3" height="3" rx="0.8" />
          <rect className="w-ln" x="10" y={y} width={[18, 14, 16][i]} height="1.8" rx="0.9" />
        </g>
      ))}
    </>
  ),
};

const WORK = [
  [['bars', 'square'], ['doc', 'tall'], ['toggle', 'wide'], ['steps', 'tall'], ['line', 'wide'], ['swatches', 'square']],
  [['kpi', 'wide'], ['donut', 'square'], ['table', 'wide'], ['modules', 'tall'], ['search', 'wide'], ['bars', 'square']],
];

export function WorkWallSlice() {
  return (
    <span className="ra-slice ra-work">
      {WORK.map((column, i) => (
        <span key={i} className={`ra-slice-col ra-work-col-${i}`}>
          {column.map(([scene, shape], j) => (
            <span key={j} className={`ra-tile ra-tile-${shape}`}>
              <svg viewBox={VIEWBOX[shape]} aria-hidden>
                {SCENES[scene]}
              </svg>
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}

function TileWall({ columns }) {
  return (
    <span className="ra-slice">
      {columns.map((column, i) => (
        <span key={i} className={`ra-slice-col ra-slice-col-${i}`}>
          {column.map(([doodle, shape], j) => (
            <span key={j} className={`ra-tile ra-tile-${shape}`}>
              <svg viewBox="0 0 20 20">
                <path d={DOODLES[doodle]} />
              </svg>
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}

// Job: a company badge on a lanyard that sways. `logo` is the company's
// square icon (public/icons/<company>.webp).
export function Badge({ logo }) {
  return (
    <span className="ra ra-badge">
      <span className="ra-badge-swing">
        <span className="ra-strap" />
        <span className="ra-clip" />
        <span className="ra-sheet ra-badge-card">
          <img src={logo} alt="" className="ra-badge-logo" loading="lazy" />
          <span className="ra-badge-name" />
          <span className="ra-badge-role" />
        </span>
      </span>
    </span>
  );
}

// Case study (New Trial Experiences), after the case study's own
// illustration: a team of three on a small ring. On hover wider rings open
// around it with people who could join, one of them already in (green), and
// the rings turn slowly while every face stays upright.
// Small flat avatars: a tinted backdrop, shoulders, head and one hairstyle.
const HAIR_STYLES = {
  curls: (c) => (
    <g fill={c}>
      {[[8.2, 7.6], [10.4, 5.9], [13.2, 5.6], [15.7, 6.9], [16.7, 9.3], [7.4, 10]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2.1" />
      ))}
    </g>
  ),
  crop: (c) => (
    <g fill={c}>
      <path d="M7.3 10c0-3.6 2.1-5.6 4.7-5.6s4.7 2 4.7 5.6c-1-.9-2.6-1.9-4.7-1.9S8.3 9.1 7.3 10Z" />
      <path d="M7.6 12.2c.4 3.3 2.2 5 4.4 5s4-1.7 4.4-5c-1 .9-2.6 1.4-4.4 1.4s-3.4-.5-4.4-1.4Z" />
    </g>
  ),
  long: (c) => (
    <path fill={c} d="M7.4 10.2c.8-2.8 2.4-4.2 4.6-4.2 2.4 0 4 1.5 4.6 4.2-1.8-1.1-3.4-2.4-4-3.6-.9 1.6-2.9 3-5.2 3.6Z" />
  ),
  bun: (c) => (
    <g fill={c}>
      <circle cx="12" cy="4.4" r="2.2" />
      <path d="M7.3 10.4c0-3.4 2.1-5.4 4.7-5.4s4.7 2 4.7 5.4c-1.3-1.5-2.8-2.3-4.7-2.3s-3.4.8-4.7 2.3Z" />
    </g>
  ),
};

function Avatar({ bg, shirt, skin, hair, style }) {
  return (
    <svg viewBox="0 0 24 24" className="ra-avatar" aria-hidden>
      <rect width="24" height="24" fill={bg} />
      {style === 'long' && <path fill={hair} d="M6.6 11.5c0-4.4 2.4-6.9 5.4-6.9s5.4 2.5 5.4 6.9V19H6.6Z" />}
      <path fill={shirt} d="M3 26c0-5.5 4-8.5 9-8.5s9 3 9 8.5Z" />
      <rect x="10.2" y="14" width="3.6" height="4.5" rx="1.2" fill={skin} />
      <ellipse cx="12" cy="11" rx="4.6" ry="5.2" fill={skin} />
      {HAIR_STYLES[style](hair)}
    </svg>
  );
}

const PEOPLE = {
  curls: { bg: '#e9e2d8', shirt: '#9db0bf', skin: '#e2b593', hair: '#3b2f2a', style: 'curls' },
  crop: { bg: '#dfe6e1', shirt: '#e3cfb2', skin: '#9c6b4e', hair: '#241c18', style: 'crop' },
  long: { bg: '#efe4de', shirt: '#c7b6cf', skin: '#f0c9a8', hair: '#6b4a35', style: 'long' },
  bun: { bg: '#dcefe2', shirt: '#5fa77a', skin: '#e7be9a', hair: '#b9783f', style: 'bun' },
};

// Someone who could join: a dashed ring around a faint silhouette.
const Prospect = () => (
  <svg viewBox="0 0 24 24" className="ra-prospect" aria-hidden>
    <circle cx="12" cy="12" r="11.3" className="ra-prospect-ring" />
    <circle cx="12" cy="10.2" r="3.6" className="ra-prospect-fig" />
    <path d="M5.6 20.4c1.2-3.4 3.6-5 6.4-5s5.2 1.6 6.4 5" className="ra-prospect-fig" />
  </svg>
);

// Rings from the centre out, each with its people at an angle (degrees,
// 0 = right, clockwise). The first ring is the team, shown at rest; the
// outer ring runs past the card's edges, where the card cuts it.
const ORBITS = [
  { r: 22, size: 16, people: [[-100, 'curls'], [25, 'crop'], [145, 'long']] },
  { r: 44, size: 14, people: [[-40, 'bun'], [95, null], [195, null]] },
  { r: 66, size: 13, people: [[-150, null], [-5, null], [60, null], [150, null]] },
];

export function TrialOrbit() {
  return (
    <span className="ra ra-orbit">
      {ORBITS.map((orbit, o) => (
        <span key={o} className={`ra-ring ra-ring-${o}`} style={{ '--r': `${orbit.r}px`, '--size': `${orbit.size}px` }}>
          {orbit.people.map(([angle, person], i) => (
            <span key={i} className="ra-ring-slot" style={{ '--a': `${angle}deg`, '--i': i }}>
              <span className={`ra-ring-person${person === 'bun' ? ' ra-ring-joined' : ''}`}>
                {person ? <Avatar {...PEOPLE[person]} /> : <Prospect />}
              </span>
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}

// Case study (Live Collections), after the case study's own illustration: a
// collection tray with a lightning bolt, wired to the API through two sync
// nodes, with a request card below one and a chart card above the other.
// On hover traffic runs in from both sides into the tray and on out to the
// request and chart cards, the sync arrows turn, the bolt charges, its
// sparkles twinkle and the chart's bars rise.
const LIVE_WIRES = ['M0 34H38', 'M112 52H71.5', 'M74.5 30H97V23', 'M18 34V53'];

const syncArrows = (cx, cy) => (
  <g className="ra-sync-arrows">
    <path d={`M${cx - 2.6} ${cy + 0.4}a2.6 2.6 0 0 1 4.6-1.9`} />
    <path d={`M${cx + 2.2} ${cy - 2.6}l.1 1.3-1.3.1`} />
    <path d={`M${cx + 2.6} ${cy - 0.4}a2.6 2.6 0 0 1-4.6 1.9`} />
    <path d={`M${cx - 2.2} ${cy + 2.6}l-.1-1.3 1.3-.1`} />
  </g>
);

export function LiveCollection() {
  return (
    <span className="ra ra-live">
      <svg viewBox="0 0 112 80" className="ra-live-svg" aria-hidden>
        <g className="ra-wire">
          <path d="M0 34H38" />
          <path d="M18 39V53" />
          <path d="M74.5 30H97V23" />
          <path d="M71.5 52H112" />
        </g>
      </svg>
      {/* traffic runs over the wires but under the rest, so it slips behind the nodes and into the tray */}
      {LIVE_WIRES.map((path, i) => (
        <span key={path} className="ra-packet" style={{ offsetPath: `path('${path}')`, '--i': i }} />
      ))}
      <svg viewBox="0 0 112 80" className="ra-live-svg" aria-hidden>
        {/* request card */}
        <g className="ra-live-request">
          <rect x="10" y="53" width="17" height="14" rx="2" />
          <path className="ra-ink-faint" d="M13.5 57h10" />
          <path className="ra-live-hl" d="M13 60.5h11" />
          <path className="ra-ink-faint" d="M13.5 64h7" />
        </g>
        {/* chart card */}
        <g className="ra-live-chart">
          <rect x="88" y="7" width="18" height="16" rx="2" />
          <rect className="ra-bar" x="91.5" y="12" width="2.6" height="8" />
          <rect className="ra-bar" x="95.7" y="10" width="2.6" height="10" style={{ '--i': 1 }} />
          <rect className="ra-bar" x="99.9" y="13.5" width="2.6" height="6.5" style={{ '--i': 2 }} />
        </g>
        {/* the collection tray, drawn at 72% so the rest has room */}
        <g transform="translate(56 41) scale(0.72) translate(-56 -41)">
        <g className="ra-tray-dip">
        <path className="ra-tray" d="M29.5 19.5h53l-6 43h-41Z" />
        <path className="ra-bolt" d="M58.5 28 49.5 42.5h6.5L53.5 54 63 39.5h-6.5Z" />
        <g className="ra-rays">
          <path d="M56.5 26.5v-2.4" pathLength="1" />
          <path d="M50.5 29l-1.7-1.7" pathLength="1" />
          <path d="M62.5 29l1.7-1.7" pathLength="1" />
        </g>
        {/* sparkles in the tray */}
        <g className="ra-sparkles">
          <path d="M42 30.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7Z" />
          <path d="M68 47.5l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6Z" style={{ '--i': 1 }} />
          <path d="M45 50.5l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5Z" style={{ '--i': 2 }} />
        </g>
        </g>
        </g>
        {/* sync nodes */}
        <circle className="ra-node" cx="18" cy="34" r="5" />
        {syncArrows(18, 34)}
        <circle className="ra-node" cx="98" cy="52" r="5" />
        {syncArrows(98, 52)}
      </svg>
    </span>
  );
}

// Case study (Pinned Environments), after the case study's own illustration:
// the environment picker, its list open below and running off the card. On
// hover the site's square cursor glides onto the chosen environment, its pin
// button shows (as it does on hover in Postman), and the cursor presses it: the pin turns green, and the same pin shows in
// the picker, and the environment moves up to the top of the list, so it
// now stays with the collection.
export function PinnedEnv() {
  return (
    <span className="ra ra-envpick">
      <span className="ra-sheet ra-env-select">
        <span className="ra-env-name" />
        <PushPin weight="fill" className="ra-env-pinned" />
        <CaretDown weight="bold" className="ra-env-caret" />
      </span>
      <span className="ra-sheet ra-env-list">
        <span className="ra-env-row ra-env-row-0">
          <span className="ra-env-line" style={{ width: '58%' }} />
        </span>
        <span className="ra-env-row ra-env-row-on">
          <Check weight="bold" className="ra-env-check" />
          <span className="ra-env-line" />
          <span className="ra-env-pin">
            <PushPin weight="bold" />
          </span>
        </span>
        <span className="ra-env-row ra-env-row-2">
          <span className="ra-env-line" style={{ width: '44%' }} />
        </span>
        <span className="ra-env-row ra-env-row-3">
          <span className="ra-env-line" style={{ width: '52%' }} />
        </span>
      </span>
      <span className="ra-env-cursor">
        <span />
      </span>
    </span>
  );
}

// The art for a card linking to `href`: a job's badge with its logo, the
// drawing wall for the 365 Days pages, the pillar sign for Mnemonic
// signages, each Sundial musing's own scene, and the note for anything else.
const SUNDIAL = {
  '/musings/gnomon_design_system': AgentLayers,
  '/musings/funnel_report': MarbleRun,
  '/musings/motion_in_code': ArcMove,
  '/musings/photo_booth': PhotoPrinter,
  '/musings/website_and_docs': BlockTower,
};
export function artFor(href) {
  const job = experience.find((item) => `/${item.slug}` === href);
  if (job?.image) return <Badge logo={job.image} />;
  if (href === '/musings/days_drawing' || href === '/playground/365-days-of-drawing') return <DrawingWallSlice />;
  if (href === '/musings/mnemonic_signages') return <PillarSign />;
  if (href === '/postman/new-trial-experiences') return <TrialOrbit />;
  if (href === '/postman/live-collections') return <LiveCollection />;
  if (href === '/postman/pinned-environments') return <PinnedEnv />;
  if (href === '/hypersonix/work') return <WorkWallSlice />;
  const Art = SUNDIAL[href] ?? WritingNote;
  return <Art />;
}
