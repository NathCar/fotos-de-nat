export interface Cell {
  col: number;
  row: number;
  align: "start" | "center" | "end";
}

type Move = "across" | "diagonal" | "down";

const ACROSS_CHANCE = 0.35;
const MAX_ACROSS = 2;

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

/** The moves for one edge-to-edge pass: `steps` sideways moves plus `downs` straight down. */
function passMoves(
  steps: number,
  downs: number,
  turning: boolean,
  random: () => number,
): Move[] {
  const moves: Move[] = [];
  let across = 0;
  for (let i = 0; i < steps; i++) {
    // Coming off an edge, the cell beside the last photo is taken, so go down.
    const canCross = !(turning && i === 0) && across < MAX_ACROSS;
    const move = canCross && random() < ACROSS_CHANCE ? "across" : "diagonal";
    across = move === "across" ? across + 1 : 0;
    moves.push(move);
  }
  let placed = 0;
  for (let tries = 0; placed < downs && tries < 200; tries++) {
    const at = 1 + Math.floor(random() * moves.length);
    if (moves[at - 1] === "down" || moves[at] === "down") continue;
    moves.splice(at, 0, "down");
    placed++;
  }
  return moves;
}

/**
 * Lays photos out as one unbroken staircase: from the top-left corner to the
 * right edge, back to the left edge, and so on. Each photo touches the one
 * before it, beside it or at a corner.
 */
export function overviewLayout(count: number, cols: number, seed = 7): Cell[] {
  if (count === 0) return [];
  const random = seeded(seed);
  const steps = cols - 1;
  const passes = Math.max(1, Math.floor((count - 1) / Math.max(1, steps)));
  const extra = Math.max(0, count - 1 - passes * steps);

  const moves: Move[] = [];
  for (let p = 0; p < passes; p++) {
    const downs =
      Math.floor((extra * (p + 1)) / passes) - Math.floor((extra * p) / passes);
    moves.push(...passMoves(steps, downs, p > 0, random));
  }

  const path = [{ col: 1, row: 1 }];
  let dir = 1;
  for (const move of moves.slice(0, count - 1)) {
    const last = path[path.length - 1];
    if (move !== "down" && (last.col + dir < 1 || last.col + dir > cols))
      dir = -dir;
    path.push({
      col: move === "down" ? last.col : last.col + dir,
      row: move === "across" ? last.row : last.row + 1,
    });
  }
  while (path.length < count) {
    const last = path[path.length - 1];
    path.push({ col: last.col, row: last.row + 1 });
  }

  // Each photo hugs the edge that meets its neighbour in the row above or below.
  return path.map((cell, i) => {
    const firstInRow = path[i - 1]?.row !== cell.row;
    const lastInRow = path[i + 1]?.row !== cell.row;
    const align =
      firstInRow && !lastInRow
        ? "start"
        : lastInRow && !firstInRow
          ? "end"
          : "center";
    return { ...cell, align };
  });
}
