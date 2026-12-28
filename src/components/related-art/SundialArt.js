// The five Sundial musings' drawings for a RelatedCard. Each is a 144 x 89
// scene (the art space of a card with a details line) that plays one short
// story on hover and rewinds quickly after. Styles are `.ra-scene` in
// sundial-art.css: `f-*` classes fill and `s-*` classes stroke with the
// shared --ra-* colours, and `to-*` names the colour a part takes on hover.

const SETTLE = 'var(--ra-settle)';
const GLIDE = 'cubic-bezier(0.65, 0, 0.35, 1)';
const range = (n) => Array.from({ length: n }, (_, i) => i);
const ms = (value) => `${Math.round(value)}ms`;
const wait = (value) => ({ '--d': ms(value) });

const Scene = ({ children, className = '' }) => <span className={`ra-scene ${className}`}>{children}</span>;
const Svg = (props) => <svg viewBox="0 0 144 89" aria-hidden {...props} />;

// One moving part: from the transform `a` to `b` on hover, and from opacity
// `oa` to `ob`, taking `time` ms after `d` ms. `at` sets the pivot in drawing
// coordinates (otherwise it is the part's own middle, or `origin`). With
// `as="path"`, `shape` is the path.
function Move({ as: Tag = 'g', a = 'none', b = 'none', oa = 1, ob = 1, time = 500, d = 0, ease = 'var(--ease-snappy)', origin = '50% 50%', at, shape, className = '', style, ...rest }) {
  const vars = {
    '--a': a, '--b': b, '--oa': oa, '--ob': ob, '--ms': ms(time), '--d': ms(d), '--e': ease,
    '--box': at ? 'view-box' : 'fill-box', '--og': at ? `${at[0]}px ${at[1]}px` : origin,
  };
  return <Tag className={`ra-move ${className}`} style={{ ...vars, ...style }} d={shape} {...rest} />;
}

// For a part that leaves its place and comes back: its target is only 0.1px
// away, and the curve goes many times past it. `points` are [time %, px up].
const HOP = 'translateY(-0.1px)';
const hopCurve = (points) => `linear(0, ${points.map(([t, px]) => `${+(px * 10).toFixed(1)} ${t}%`).join(', ')}, 1)`;

// GLIDE in numbers, so other parts can keep time with it
const bezier = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
function glideAt(time) {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (bezier(0.65, 0.35, mid) < time) lo = mid;
    else hi = mid;
  }
  return bezier(0, 1, lo);
}
const timeOf = (progress) => range(101).find((i) => glideAt(i / 100) >= progress) / 100;

/* Building a design system with agents: tokens, components and a screen lift
   apart, with an agent on each. The extra greys are cut and the kept colours
   spread upwards. */

const plane = (y) => `matrix(0.76 0.34 -0.76 0.34 72 ${y})`;
const Plane = ({ y, children }) => (
  <g transform={plane(y)}>
    <rect className="f-paper s-ink" width="60" height="60" rx="5" strokeWidth="1.5" />
    {children}
  </g>
);
// x, y is the middle of its head; `side` is where its layer is (1 right)
const Agent = ({ x, y, d, side = 1 }) => (
  <Move a={`translate(${side * 8}px, 4px)`} time={700} d={d} ease={SETTLE}>
    <g className="ra-agent" style={{ ...wait(d + 420), '--x': `${side * 2.5}px` }}>
      <g transform={`translate(${x} ${y}) scale(0.74)`}>
        <path className="s-ink" d="M0-8v-4M-11-1.5v4M11-1.5v4" strokeWidth="1.4" />
        <circle className="ra-tint f-paper s-ink to-green" style={wait(d + 200)} cx="0" cy="-13.5" r="2" />
        <rect className="f-paper s-ink" x="-9" y="-8" width="18" height="15.5" rx="5" strokeWidth="1.25" />
        <rect className="f-soft" x="-6.3" y="-4.6" width="12.6" height="8" rx="3" />
        <g className="ra-eyes" style={wait(d + 700)}>
          <circle className="f-ink" cx="-2.9" cy="-0.6" r="1.4" />
          <circle className="f-ink" cx="2.9" cy="-0.6" r="1.4" />
        </g>
      </g>
    </g>
  </Move>
);
const KEPT = { 0: 'to-green', 2: 'to-mid', 4: 'to-text', 9: 'to-green', 11: 'to-mid', 14: 'to-text' };

export function AgentLayers() {
  return (
    <Scene className="ra-scene-centre">
      <Svg>
        <Move b="translateY(9px)" time={750} ease={SETTLE}>
          <Plane y={34}>
            {range(16).map((i) => (
              <Move key={i} as="circle" className={`ra-tint f-line ${KEPT[i] ?? ''}`} cx={10.5 + (i % 4) * 13} cy={10.5 + Math.floor(i / 4) * 13} r="4.4"
                b={i in KEPT ? 'scale(1.15)' : 'scale(0.3)'} ob={i in KEPT ? 1 : 0.7} time={400} d={300 + i * 25} />
            ))}
          </Plane>
          <Agent x={18} y={62} d={0} />
        </Move>
        <Plane y={24}>
          {[[8, 9, 24, 11, 'to-green'], [37, 9, 15, 11, 'to-text'], [8, 27, 44, 9], [8, 43, 18, 9], [32, 43, 20, 9, 'to-mid']].map(([x, y, w, h, to = ''], i) => (
            <rect key={i} className={`ra-tint f-line ${to}`} style={wait(480 + i * 70)} x={x} y={y} width={w} height={h} rx={i < 2 ? 5.5 : 3} />
          ))}
        </Plane>
        <Agent x={126} y={43} d={80} side={-1} />
        <Move b="translateY(-9px)" time={750} ease={SETTLE}>
          <Plane y={14}>
            <rect className="ra-tint f-faint to-soft" style={wait(700)} x="0.8" y="0.8" width="15" height="58.4" rx="4" />
            <rect className="f-text" x="21" y="8" width="20" height="4.5" rx="2" />
            <rect className="f-line" x="21" y="18" width="32" height="16" rx="2.5" />
            <rect className="ra-tint f-line to-mid" style={wait(790)} x="21" y="39" width="14.5" height="13" rx="2.5" />
            <rect className="ra-tint f-line to-green" style={wait(870)} x="38.5" y="39" width="14.5" height="13" rx="2.5" />
          </Plane>
          <Agent x={18} y={30} d={160} />
        </Move>
      </Svg>
    </Scene>
  );
}

/* How many leads did we get?: one lead (green) followed all the way down to
   the cup, while the others fall off at the turns. */

const ROLL = 'cubic-bezier(0.45, 0.05, 0.7, 0.9)';
const MARBLES = [
  { path: 'M16 13L102 22.5Q128 27 139 104', from: '26%', d: 0, time: 800 },
  { path: 'M16 13L102 22.5Q112 24 112 38.8L42 46.5Q18 50 7 104', from: '8.5%', d: 100, time: 1250 },
  { path: 'M16 13L102 22.5Q112 24 112 38.8L42 46.5Q32 48 32 62.8L94 69.8Q113 70 114 75.5', from: '0%', d: 200, time: 1700, lead: true },
];
const RAMPS = ['M8 18.5 100 28.7', 'M124 43.5 44 52.3', 'M20 67.5 92 75.5'];
const PINS = [[18, 19.6], [90, 27.6], [54, 51.2], [116, 44.4], [28, 68.4], [84, 74.6]];

export function MarbleRun() {
  return (
    <Scene>
      <Svg>
        <path className="s-edge" d="M18 20V96M90 28V96M54 52V96M116 45V70" strokeWidth="1.5" />
        {RAMPS.map((d) => (
          <g key={d}>
            <path className="s-ink" d={d} strokeWidth="5" />
            <path className="s-paper" d={d} strokeWidth="3" />
          </g>
        ))}
        {PINS.map(([x, y]) => <circle key={`${x} ${y}`} className="f-ink" cx={x} cy={y} r="0.9" />)}
      </Svg>
      {MARBLES.map(({ path, from, d, time, lead }) => (
        <span key={path} className={`ra-marble ${lead ? 'ra-marble-lead' : ''}`} style={{ offsetPath: `path('${path}')`, '--from': from, '--ms': ms(time), '--d': ms(d), '--e': ROLL }} />
      ))}
      <Svg>
        <Move b={HOP} time={450} d={1850} ease={hopCurve([[25, -2], [55, 1], [80, 0]])}>
          <path className="ra-tint f-paper s-ink to-soft to-deep" style={wait(1850)} d="M101 76h26l-3 20h-20Z" />
          <path className="ra-tint s-ink to-deep" style={wait(1850)} d="M99.5 76h29" strokeWidth="2.4" />
        </Move>
      </Svg>
    </Scene>
  );
}

/* My favorite thing next to product design: the square turns through an arc
   and leaves its frames behind, over the timeline that drives it. */

const RUN = 1400;
const SPAN = 88;
const arc = (p) => 4 * p * (1 - p) * 20;
const ARC_CURVE = hopCurve(range(24).map((i) => [(i + 1) * 4, arc(glideAt((i + 1) / 25))]));
const BOX = { x: 19.5, y: 27, width: 17, height: 17, rx: 4.5 };
const TRACKS = [{ y: 64.5, keys: [28, 72, 116], fill: 'f-mid' }, { y: 79, keys: [28, 116], fill: 'f-soft' }];

export function ArcMove() {
  return (
    <Scene>
      <Svg>
        <path className="s-edge" d="M-8 48H152" />
        <path className="s-text" d="M28 35.5Q72-4.5 116 35.5" strokeDasharray="0.5 4" strokeWidth="1.3" />
        {range(5).map((i) => {
          const p = i / 5;
          return (
            <Move key={i} oa={0} time={200} d={timeOf(p) * RUN + 60}>
              <rect className="f-paper s-green" {...BOX} opacity={0.4 + p * 0.55} transform={`translate(${p * SPAN} ${-arc(p)}) rotate(${p * 180} 28 35.5)`} />
            </Move>
          );
        })}
        <Move b={`translateX(${SPAN}px)`} time={RUN} ease={GLIDE}>
          <Move b={HOP} time={RUN} ease={ARC_CURVE}>
            <Move b="rotate(180deg)" time={RUN} ease={GLIDE}>
              <rect className="ra-tint f-mid s-deep to-green" {...BOX} />
            </Move>
          </Move>
        </Move>
        {range(29).map((i) => <path key={i} className="s-edge" d={`M${-5 + i * 5.5} ${(i + 2) % 4 ? 53.5 : 51.5}V56`} />)}
        {TRACKS.map(({ y, keys, fill }) => (
          <g key={y}>
            <rect className="f-faint" x="-8" y={y - 5} width="160" height="10" />
            <Move as="rect" className={fill} x="28" y={y - 5} width={SPAN} height="10" a="scaleX(0)" origin="0% 50%" time={RUN} ease={GLIDE} />
            {keys.map((x) => (
              <path key={x} className="ra-tint f-paper s-ink to-green to-deep" style={wait(timeOf((x - 28) / SPAN) * RUN)} d={`M${x} ${y - 3.6}l3.6 3.6-3.6 3.6-3.6-3.6Z`} />
            ))}
          </g>
        ))}
        <Move b={`translateX(${SPAN}px)`} time={RUN} ease={GLIDE}>
          <path className="s-deep" d="M28 55V96" strokeWidth="1.3" />
          <path className="f-deep" d="M23.5 50.5h9V55L28 59.5 23.5 55Z" />
        </Move>
      </Svg>
    </Scene>
  );
}

/* Sundials, cookies and a photo booth: the print comes out in short pushes,
   three faces smiling, and tips a little once it is out. */

const Guest = ({ x, y, scale, head, body }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path className={body} d="M-15 0c0-10 6-15 15-15s15 5 15 15Z" />
    <circle className={head} cx="0" cy="-24.5" r="8.5" />
    <path className="s-paper" d="M-3.5-23q3.5 3.5 7 0" strokeWidth="1.8" />
  </g>
);

export function PhotoPrinter() {
  return (
    <Scene>
      <Svg>
        <Move at={[72, 62]} b="rotate(-2.5deg)" d={1330} ease={SETTLE}>
          <Move a="translateY(31px)" time={1450} ease="linear(0, 0.3 14%, 0.3 24%, 0.62 40%, 0.62 50%, 0.95 68%, 1.02 80%, 1)">
            <rect className="ra-lift f-paper s-ink" x="42" y="6" width="60" height="64" rx="2.5" />
            <svg x="46.5" y="10.5" width="51" height="37" viewBox="46.5 10.5 51 37" className="ra-crop">
              <rect className="f-soft" x="46" y="10" width="52" height="38" />
              <Guest x={58} y={50} scale={0.72} head="f-text" body="f-line" />
              <Guest x={86} y={50} scale={0.72} head="f-text" body="f-line" />
              <Guest x={72} y={52} scale={0.88} head="f-green" body="f-mid" />
            </svg>
          </Move>
        </Move>
        <path className="ra-lift f-paper s-ink" d="M27 63q0-6 6-6h78q6 0 6 6v40H27Z" />
        <path className="s-ink" d="M37 62.5h70" strokeWidth="2.6" />
        <path className="s-edge" d="M27.5 70h89" />
        <rect className="f-line" x="37" y="77.5" width="22" height="3" rx="1.5" />
        <circle className="f-line" cx="98" cy="79" r="2.6" />
        <circle className="ra-tint ra-led f-line to-green" cx="106.5" cy="79" r="2.6" />
      </Svg>
    </Scene>
  );
}

/* Old tech debt doesn't have to wait anymore: a stack kept up by tape and a
   plank. The old block shatters, the rows jump, the new block slams in and
   everything lands square. The stack stands below the card's edge. */

const Row = ({ x = 42, y, width = 60, cuts = [], tone = 'f-paper s-ink' }) => (
  <>
    <rect className={tone} x={x} y={y} width={width} height="14" rx="2" />
    {cuts.map((cut) => <path key={cut} className="s-ink" d={`M${cut} ${y}v14`} />)}
  </>
);
const SHARDS = [
  ['M43 70 55 68.5l3 6-4 7.5H42Z', 'translate(-26px, 20px) rotate(-110deg)'],
  ['M55 68.5l14-.8 2 6-6 8.3H54l4-7.5Z', 'translate(-12px, 28px) rotate(70deg)'],
  ['M69 67.7 85 67l-3 6 2 9H65l6-8.3Z', 'translate(6px, 30px) rotate(-60deg)'],
  ['M85 67 102 66.5V82H84l-2-9Z', 'translate(28px, 20px) rotate(100deg)'],
];
const ROWS = [
  { y: 54, cuts: [70], up: 5.5 },
  { y: 40, cuts: [58, 88], up: 7.5 },
  { y: 26, x: 52, width: 40, up: 9.5, flag: true },
];
const jump = (up) => hopCurve([[8, up * 0.7], [18, up], [36, up * 1.05], [50, up * 0.8], [60, 0], [67, up * 0.24], [75, 0], [80, up * 0.06], [85, 0]]);
const PUFFS = [[34, 81, 4.5, -13], [27, 86, 3, -9], [110, 81, 4.5, 13], [117, 86, 3, 9]];

export function BlockTower() {
  return (
    <Scene>
      <Svg>
        <Row y={82} cuts={[62, 82]} />
        <Move at={[24, 95]} b="rotate(-118deg)" time={520} ease="cubic-bezier(0.4, 0, 0.8, 0.7)">
          <path className="f-paper s-ink" d="M22 96 41 56l3.2 1.5L26 96Z" />
        </Move>
        <Move ob={0} time={280} d={440}>
          {SHARDS.map(([shape, b]) => (
            <Move key={shape} as="path" className="f-faint s-ink" shape={shape} b={b} time={620} d={60} ease="cubic-bezier(0.2, 0.6, 0.5, 1)" />
          ))}
        </Move>
        <Move ob={0} b="translate(-18px, 22px) rotate(-60deg)" time={400} d={40}>
          <path className="s-mid" d="M66 70.5l12 7.5M78 70.5l-12 7.5" strokeWidth="4.5" strokeLinecap="butt" />
        </Move>
        {[[108, 71, 26], [112, 75, 30], [108, 79, 22]].map(([x, y, width], i) => (
          <path key={y} className="ra-whoosh s-green" d={`M${x} ${y}h${width}`} style={wait(400 + i * 25)} />
        ))}
        <Move a="translateX(74px)" oa={0} time={300} d={360} ease="cubic-bezier(0.3, 0, 0.3, 1.2)">
          <Row y={68} tone="f-green s-deep" />
        </Move>
        {ROWS.map(({ up, flag, ...row }, i) => (
          <Move key={row.y} b={HOP} time={1100} d={i * 25} ease={jump(up)}>
            <Move at={[102, 68]} a={`rotate(${-5 - i * 0.8}deg)`} time={620} d={120} ease={SETTLE}>
              <Row {...row} />
              {flag && (
                <>
                  <path className="s-ink" d="M72 26V12" strokeWidth="1.3" />
                  <Move at={[72, 16]} a="skewY(14deg) scaleX(0.7)" time={700} d={780} ease={SETTLE}>
                    <path className="ra-tint f-line s-ink to-green to-deep" style={wait(780)} d="M72 12q5-2 8.5 0t8.5 0v7.5q-5 2-8.5 0t-8.5 0Z" />
                  </Move>
                </>
              )}
            </Move>
          </Move>
        ))}
        {PUFFS.map(([x, y, r, dx]) => (
          <circle key={x} className="ra-puff f-paper s-ink" cx={x} cy={y} r={r} style={{ ...wait(640), '--x': `${dx}px` }} />
        ))}
      </Svg>
    </Scene>
  );
}
