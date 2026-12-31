// Birds that come to a still cursor and peck at the square as if it were food,
// then run off when it moves (SquareCursor, loaded the first time they come).
// What they do is one of the stories in cursor-stories.js, never the same one
// twice in a row; this plays it, each bird on its own clock.
import { bird, HEIGHT, WIDTH } from '@/lib/cursor-bird';
import { movesWith, STORIES } from '@/lib/cursor-stories';

const GROUND = 8; // the birds' feet, below the middle of the square

const easeInOut = (t) => t * t * (3 - 2 * t);
let last = null; // the story they acted out last

// A story that fits beside the square, and which way round (`way` -1 mirrors it).
function choose(left, right, random) {
  const options = Object.entries(STORIES).flatMap(([name, { often, room }]) => [1, -1]
    .filter((way) => name !== last && room[0] <= (way > 0 ? left : right) && room[1] <= (way > 0 ? right : left))
    .map((way) => ({ name, way, often })));
  let pick = random() * options.reduce((sum, { often }) => sum + often, 0);
  return options.find(({ often }) => (pick -= often) < 0) ?? options[0];
}

// Brings birds to `spot`. Calls `onPeck(side, big)` as a beak lands (`big` when
// it takes a piece away) and `onDone` when they have all gone by themselves.
// Returns null with no room for any, or a function that scares them off:
// `scare({ x })`.
export function invite({ layer, spot, onPeck, onDone, random = Math.random }) {
  const ground = spot.y + GROUND;
  if (ground < 60 || ground > innerHeight - 4) return null;
  const [left, right] = [spot.x, innerWidth - spot.x];
  const story = choose(left, right, random);
  if (!story) return null;
  const { name, way } = story;
  const moves = movesWith(random);
  const cast = STORIES[name].cast(moves, way > 0 ? [left, right] : [right, left]);
  if (!cast.length) return null;
  last = name;

  const { between, hold } = moves;
  const scene = {};
  const birds = cast.map(({ x, wait = 0, life }) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    el.setAttribute('viewBox', `0 0 ${WIDTH} ${HEIGHT}`);
    el.setAttribute('width', WIDTH);
    el.setAttribute('height', HEIGHT);
    el.style.opacity = 0;
    layer.append(el);
    const me = {
      el, x, face: -Math.sign(x), wait, lift: 0, step: null, pose: {}, seen: false, born: 0, gone: false,
      bite: (big) => onPeck(Math.sign(me.x) * way, big),
    };
    me.life = life(me, scene);
    return me;
  });

  function* flee(me, away) {
    const { carry } = me.pose;
    // Caught in the air, it comes down first. Otherwise it takes a moment to
    // notice, and starts.
    if (me.lift > 1) yield { ms: 90, fall: me.lift, draw: () => ({ air: true, nod: -10, carry }) };
    else {
      yield hold(between(0, 170), me.pose);
      yield { ms: 90, arc: 5, draw: () => ({ air: true, nod: -10, carry }) };
    }
    me.face = away;
    yield hold(50, { dip: 6, lean: 8, carry });
    yield moves.runOff(me, away, between(32, 42), { carry });
  }

  let frame = 0;
  let before = performance.now();

  const next = (me, now) => {
    const { value, done } = me.life.next();
    if (done) {
      me.gone = true;
      me.el.remove();
      return;
    }
    me.step = { ...value, from: me.x, start: now, drawn: -1 };
  };

  const show = (me, now) => {
    const { ms, x = me.step.from, arc = 0, fall = 0, every = 1e6, stepped, fade, away, draw, from, start } = me.step;
    if (away) return;
    const t = Math.min(1, (now - start) / ms);
    // Walking and running, it moves a drawing at a time, like its feet.
    me.x = from + (x - from) * (stepped ? Math.min(1, (Math.floor((now - start) / every) * every) / ms) : easeInOut(t));
    me.lift = arc * 4 * t * (1 - t) + fall * (1 - t * t);
    me.el.style.transform = `translate(${spot.x + way * me.x - WIDTH / 2}px, ${ground - me.lift - HEIGHT}px)`;
    if (!me.seen) {
      me.seen = true;
      me.born = now;
    }
    // It fades in over its first steps, and out over its last.
    me.el.style.opacity = Math.min(1, (now - me.born) / 350, fade ? (1 - t) * 2.5 : 1);
    const i = Math.floor((now - start) / every);
    if (i === me.step.drawn) return;
    me.step.drawn = i;
    me.pose = draw(i);
    me.el.innerHTML = bird({ ...me.pose, flip: me.face * way < 0 });
  };

  let scared = false;
  const tick = (now) => {
    // After a stall (a hidden tab), carry on from where they were.
    const passed = Math.min(100, Math.max(0, now - before));
    const skipped = Math.max(0, now - before - 100);
    before = now;
    birds.forEach((me) => {
      if (me.gone) return;
      if (me.wait > 0) {
        me.wait -= passed;
        return;
      }
      if (me.step) me.step.start += skipped;
      if (!me.step || now >= me.step.start + me.step.ms || me.step.ready?.()) {
        if (me.step) show(me, now);
        next(me, now);
      }
      if (!me.gone) show(me, now);
    });
    if (birds.some((me) => !me.gone)) frame = requestAnimationFrame(tick);
    else if (!scared) onDone();
  };
  frame = requestAnimationFrame(tick);

  const scare = ({ x }) => {
    if (scared) return;
    scared = true;
    const from = (x - spot.x) * way;
    birds.forEach((me) => {
      if (me.gone) return;
      me.wait = 0;
      if (!me.seen) {
        me.gone = true;
        me.el.remove();
        return;
      }
      // Away from the pointer, or its own way if the pointer is right there.
      const away = Math.sign(Math.abs(me.x - from) > 12 ? me.x - from : me.x) || 1;
      me.life = flee(me, away);
      me.step = null;
    });
  };
  scare.stop = () => {
    scared = true;
    cancelAnimationFrame(frame);
    birds.forEach(({ el }) => el.remove());
  };
  return scare;
}
