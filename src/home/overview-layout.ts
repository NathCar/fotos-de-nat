export interface Cell {
  col: number;
  row: number;
  align: "start" | "center" | "end";
}

const ALIGNS: Cell["align"][] = ["start", "start", "center", "end"];

// Diagonals are weighted double so the page reads as staircases.
const STEPS: [number, number][] = [
  [1, 1],
  [-1, 1],
  [1, 1],
  [-1, 1],
  [1, 0],
  [0, 1],
];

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

/** Places photos one column wide on a grid, in short diagonal, flat or vertical runs. */
export function overviewLayout(count: number, cols: number, seed = 7): Cell[] {
  const random = seeded(seed);
  const pick = <T>(items: T[]): T => items[Math.floor(random() * items.length)];
  const taken = new Set<string>();
  const cells: Cell[] = [];
  let top = 1;

  while (cells.length < count) {
    const length = 2 + Math.floor(random() * 4);
    const [dc, dr] = pick(STEPS);
    let col = 1 + Math.floor(random() * cols);
    let row = Math.max(1, top + Math.floor(random() * 3) - 1);
    let placed = 0;

    while (placed < length && cells.length < count) {
      const key = `${col},${row}`;
      if (col < 1 || col > cols || taken.has(key)) break;
      taken.add(key);
      cells.push({ col, row, align: pick(ALIGNS) });
      placed++;
      col += dc;
      row += dr;
    }
    top += Math.max(1, Math.ceil(placed / 2));
  }
  return cells;
}
