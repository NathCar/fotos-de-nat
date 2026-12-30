const stacked = matchMedia("(orientation: portrait)");

/** Moves the two columns in opposite directions as the visitor scrolls. */
export function initWall(wall: HTMLElement): void {
  const left = [...wall.querySelectorAll<HTMLElement>(".left li")];
  const right = [...wall.querySelectorAll<HTMLElement>(".right li")];
  const topLabel = document.querySelector<HTMLElement>("[data-top-label]");
  const bottomLabel = document.querySelector<HTMLElement>(
    "[data-bottom-label]",
  );
  let queued = false;

  function titleAt(cells: HTMLElement[], y: number): string {
    const cell = cells.find((li) => {
      const { top, bottom } = li.getBoundingClientRect();
      return top <= y && bottom > y;
    });
    return cell?.dataset.title ?? "";
  }

  /** Names the photos touching the top and bottom edges of the screen. */
  function updateLabels(): void {
    const all = [...left, ...right];
    if (topLabel)
      topLabel.textContent = titleAt(stacked.matches ? all : left, 1);
    if (bottomLabel)
      bottomLabel.textContent = titleAt(
        stacked.matches ? all : right,
        wall.clientHeight - 1,
      );
  }

  function update(): void {
    queued = false;
    const range = wall.scrollHeight - wall.clientHeight;
    const progress = range > 0 ? wall.scrollTop / range : 0;
    wall.style.setProperty("--p", String(Math.min(1, Math.max(0, progress))));
    updateLabels();
  }

  function queue(): void {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  wall.addEventListener("scroll", queue, { passive: true });
  new ResizeObserver(queue).observe(wall);
  // The browser can't scroll to photos moved by a transform, so tabbing does it here.
  wall.addEventListener("focusin", (e) => {
    const link = e.target as HTMLElement;
    const cell = link.closest("li");
    if (!cell || stacked.matches || !link.matches(":focus-visible")) return;
    const inLeft = left.includes(cell);
    const cells = inLeft ? left : [...right].reverse();
    const place = cells.indexOf(cell) / Math.max(1, cells.length - 1);
    wall.scrollTop = place * (wall.scrollHeight - wall.clientHeight);
  });
  update();

  const loadRest = () => {
    for (const img of wall.querySelectorAll("img")) img.loading = "eager";
  };
  if (document.readyState === "complete") loadRest();
  else addEventListener("load", loadRest, { once: true });
}
