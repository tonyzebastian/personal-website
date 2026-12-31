// When the cursor's bird decides to come up (SquareCursor). It behaves like a
// bird and not a tooltip: keen the first time and after a break, shy straight
// after a visit, wary while the pointer rushes about, and now and then a
// surprise. Every wait is picked at random from a range, so it never settles
// into a rhythm.
const KEEN = [60, 180]; // milliseconds on a link before it comes up
const SHY = [500, 1200];
const SLOW = [1800, 2800]; // in no hurry this time
const WARY = [900, 1700];

const SURPRISE = 0.25; // how often it is keen when it should be shy
const DAWDLE = 0.2; // how often it takes its time
const REST = [5000, 9000]; // away this long, it is keen again
const RUSH = { links: 3, within: 1500 }; // this many links this quickly is rushing about

export function createMood(random = Math.random) {
  const between = ([low, high]) => low + random() * (high - low);
  let arrivals = [];
  let keenFrom = -Infinity;
  let surprised = false;

  return {
    between,
    // The pointer reached a link: how long it has to stay for the bird to come.
    wait(now) {
      arrivals = [...arrivals.filter((time) => now - time < RUSH.within), now];
      if (arrivals.length >= RUSH.links) return between(WARY);
      if (now >= keenFrom) return between(KEEN);
      const mood = random();
      // Never two surprises in a row.
      if (mood < SURPRISE && !surprised) {
        surprised = true;
        return between(KEEN);
      }
      surprised = false;
      return between(mood > 1 - DAWDLE ? SLOW : SHY);
    },
    // It went back down after a visit.
    left(now) {
      keenFrom = now + between(REST);
    },
  };
}

// When birds come to a cursor that has stopped moving (lib/cursor-visitors.js).
const FIRST_VISIT = [4000, 8000]; // how long it has to be still the first time
const VISIT = [6000, 20000]; // and later on

export function createVisits(random = Math.random) {
  const between = ([low, high]) => low + random() * (high - low);
  let first = true;
  return {
    wait: () => between(first ? FIRST_VISIT : VISIT),
    left() {
      first = false;
    },
  };
}
