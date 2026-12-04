export interface Cell {
  col: number;
  row: number;
  align: "start" | "center" | "end";
}

interface Point {
  col: number;
  row: number;
}

const ACROSS_CHANCE = 0.25;
const DOWN_CHANCE = 0.15;
const MAX_ACROSS = 2;
const ARM_ACROSS_CHANCE = 0.3;

/** Small seeded PRNG (mulberry32), so the same photos always get the same layout. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A single staircase from `from` (not included) down to the `edge` column. */
function run(from: Point, edge: number, random: () => number): Point[] {
  const dir = Math.sign(edge - from.col);
  const out: Point[] = [];
  let { col, row } = from;
  let across = 0;
  let last = "";
  while (col !== edge) {
    const r = random();
    // The first step is diagonal so it can't land on the cell beside `from`.
    const move =
      out.length > 0 && across < MAX_ACROSS && r < ACROSS_CHANCE
        ? "across"
        : out.length > 0 && last !== "down" && r > 1 - DOWN_CHANCE
          ? "down"
          : "diagonal";
    if (move !== "down") col += dir;
    if (move !== "across") row++;
    across = move === "across" ? across + 1 : 0;
    last = move;
    out.push({ col, row });
  }
  return out;
}

/** Two staircases that start on opposite edges of `row` and step inwards until they meet. */
function vee(
  row: number,
  edge: number,
  cols: number,
  random: () => number,
): [Point[], Point[]] {
  const far = edge === 1 ? cols : 1;
  const [da, db] = edge === 1 ? [1, -1] : [-1, 1];
  let a = edge;
  let b = far;
  const near: Point[] = [{ col: a, row }];
  const other: Point[] = [{ col: b, row }];
  const gap = () => Math.abs(b - a);

  while (gap() > 1) {
    if (gap() > 3 && random() < ARM_ACROSS_CHANCE)
      near.push({ col: (a += da), row });
    if (gap() > 3 && random() < ARM_ACROSS_CHANCE)
      other.push({ col: (b += db), row });
    if (gap() <= 1) break;
    row++;
    near.push({ col: (a += da), row });
    // Two apart, only one arm can step in; the other steps straight down.
    if (gap() === 1) other.push({ col: b, row });
    else other.push({ col: (b += db), row });
  }
  return [near, other];
}

/**
 * Lays photos out like a staircase drawing: a staircase from the top-left
 * corner to the right edge, then two staircases that meet in the middle, then
 * one out to an edge, and so on. Every photo touches one placed before it.
 */
export function overviewLayout(count: number, cols: number, seed = 7): Cell[] {
  if (count === 0) return [];
  const random = seeded(seed);
  const path: Point[] = [{ col: 1, row: 1 }];
  let from = path[0];
  let edge = cols;

  while (path.length < count) {
    path.push(...run(from, edge, random));
    const [near, far] = vee(path[path.length - 1].row + 1, edge, cols, random);
    // The far arm is added from the meeting point outwards, so a cut-off arm still touches.
    path.push(...near, ...[...far].reverse());
    const a = near[near.length - 1];
    const b = far[far.length - 1];
    from = a.row >= b.row ? a : b;
    edge = from.col - 1 > cols - from.col ? 1 : cols;
  }
  const cells = path.slice(0, count);

  const taken = new Set(cells.map((c) => `${c.col},${c.row}`));
  const touches = (c: Point, dr: number) =>
    [-1, 0, 1].some((dc) => taken.has(`${c.col + dc},${c.row + dr}`));

  // Each photo hugs the edge of its row that meets its neighbours.
  return cells.map((c) => {
    const up = touches(c, -1);
    const down = touches(c, 1);
    const align = up && !down ? "start" : down && !up ? "end" : "center";
    return { ...c, align };
  });
}
