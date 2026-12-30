const OFFSET_KEY = "wall-offset";
const stacked = matchMedia("(orientation: portrait)");

const wrap = (n: number, size: number) => ((n % size) + size) % size;

/**
 * Loops the photos endlessly: on computers in two columns moving in opposite
 * directions, on phones in one. Scrolling only supplies the distance; each photo
 * is placed on a ring and reappears at the other end.
 */
export function initWall(wall: HTMLElement): void {
  const cells = [...wall.querySelectorAll<HTMLElement>("[data-cell]")];
  const left = cells.filter((_, i) => i % 2 === 0);
  const right = cells.filter((_, i) => i % 2 === 1);
  const topLabel = document.querySelector<HTMLElement>("[data-top-label]");
  const bottomLabel = document.querySelector<HTMLElement>(
    "[data-bottom-label]",
  );

  // Measured in photos rather than pixels, so resizing keeps your place.
  let offset = savedOffset();
  let lastScroll = 0;
  let idle = 0;

  function savedOffset(): number {
    try {
      return Number(sessionStorage.getItem(OFFSET_KEY)) || 0;
    } catch {
      return 0;
    }
  }

  function savePlace(): void {
    try {
      sessionStorage.setItem(OFFSET_KEY, String(offset));
    } catch {}
  }

  const photoHeight = () => wall.clientWidth * (stacked.matches ? 1.5 : 0.75);

  /** Places one column and returns the title of the photo at `edge`. */
  function place(
    column: HTMLElement[],
    height: number,
    edge: number,
    topOf: (i: number) => number,
  ): string {
    let title = "";
    column.forEach((cell, i) => {
      const y = wrap(topOf(i) + height, column.length * height) - height;
      cell.style.transform = `translateY(${y}px)`;
      if (y <= edge && y + height > edge) title = cell.dataset.title ?? "";
    });
    return title;
  }

  function render(): void {
    const height = photoHeight();
    const screen = wall.clientHeight;
    const down = (i: number) => (i - offset) * height;
    const up = (i: number) => screen - (i + 1 - offset) * height;
    let top: string;
    let bottom: string;
    if (stacked.matches) {
      top = place(cells, height, 1, down);
      bottom = place(cells, height, screen - 1, down);
    } else {
      top = place(left, height, 1, down);
      bottom = place(right, height, screen - 1, up);
    }
    if (topLabel) topLabel.textContent = top;
    if (bottomLabel) bottomLabel.textContent = bottom;
  }

  /** Puts the hidden scrollbar back in the middle, so it never reaches an end. */
  function recentre(): void {
    const middle = (wall.scrollHeight - wall.clientHeight) / 2;
    if (Math.abs(wall.scrollTop - middle) > middle / 2) wall.scrollTop = middle;
    lastScroll = wall.scrollTop;
  }

  wall.addEventListener(
    "scroll",
    () => {
      offset += (wall.scrollTop - lastScroll) / photoHeight();
      lastScroll = wall.scrollTop;
      render();
      clearTimeout(idle);
      idle = window.setTimeout(() => {
        recentre();
        savePlace();
      }, 150);
    },
    { passive: true },
  );

  // The browser can't scroll to photos placed by a transform, so tabbing does it here.
  wall.addEventListener("focusin", (e) => {
    const link = e.target as HTMLElement;
    const cell = link.closest<HTMLElement>("[data-cell]");
    if (!cell || !link.matches(":focus-visible")) return;
    const i = cells.indexOf(cell);
    requestAnimationFrame(() => {
      offset = stacked.matches ? i : Math.floor(i / 2);
      lastScroll = wall.scrollTop;
      render();
    });
  });

  // Leaving before the scroll settles would otherwise lose your place.
  addEventListener("pagehide", savePlace);

  recentre();
  new ResizeObserver(() => {
    lastScroll = wall.scrollTop;
    render();
  }).observe(wall);
  render();

  const loadRest = () => {
    for (const img of wall.querySelectorAll("img")) img.loading = "eager";
  };
  if (document.readyState === "complete") loadRest();
  else addEventListener("load", loadRest, { once: true });
}
