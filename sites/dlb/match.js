// Which prize does a ticket match? Pure functions, shared by the site and the tests.
const sorted = (a) => [...a].sort().join();
export function matchTicket(game, draw, t) {
  const same = (n) => String(n).replace(/^0+(?=\d)/, '');
  const nums = draw.nums.map(same), mine = t.nums.map(same);
  const n = new Set(mine.filter((x) => nums.includes(x))).size;
  const l = !!draw.letter && t.letter?.toUpperCase() === draw.letter;
  const s = !!draw.special && !!t.special && same(t.special) === same(draw.special);
  const z = !!draw.sign && t.sign === draw.sign;
  const first = nums.findIndex((x, i) => x !== mine[i]), f = first < 0 ? nums.length : first;
  const back = [...nums].reverse().findIndex((x, i) => x !== mine[mine.length - 1 - i]), b = back < 0 ? nums.length : back;
  const ok = (r) => (!r.n || n >= r.n) && (!r.l || l) && (!r.s || s) && (!r.z || z) && (!r.first || f >= r.first) && (!r.last || b >= r.last) && (!r.all || f === nums.length) && (!r.any || sorted(nums) === sorted(mine));
  const hit = game.tiers.filter((x) => ok(x[2])).sort((a, c) => c[1] - a[1])[0];
  return { hit, top: hit === game.tiers[0], n, l, s, z, f, b };
}
