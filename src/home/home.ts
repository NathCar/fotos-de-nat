const portraitScreen = matchMedia("(orientation: portrait)");
const ZOOM = 0.4;
const PORTRAIT_ZOOM = 0.7;

export function initHome(root: HTMLElement): void {
  const overview = root.querySelector<HTMLElement>("[data-overview]");
  const title = document.querySelector<HTMLAnchorElement>("[data-nav-title]");
  if (!overview || !title) return;

  let zoomedOn: HTMLElement | null = null;

  function setTitle(link: HTMLAnchorElement | null): void {
    title!.textContent = link?.dataset.title ?? "";
    if (link) title!.href = link.href;
    else title!.removeAttribute("href");
  }

  function zoomIn(block: HTMLElement): void {
    const r = block.getBoundingClientRect();
    const box = overview!.getBoundingClientRect();
    const scale = zoomScale(r, box);
    const x = box.width / 2 - (r.left - box.left + r.width / 2) * scale;
    const y = box.height / 2 - (r.top - box.top + r.height / 2) * scale;
    overview!.style.transform = `matrix(${scale}, 0, 0, ${scale}, ${x}, ${y})`;
    overview!.classList.add("zoomed");
    zoomedOn?.classList.remove("focus");
    zoomedOn = block;
    block.classList.add("focus");
    setTitle(block.querySelector("a"));
  }

  function zoomScale(r: DOMRect, box: DOMRect): number {
    const zoom = r.height > r.width ? PORTRAIT_ZOOM : ZOOM;
    return Math.min(box.width / r.width, box.height / r.height) * zoom;
  }

  // Load zoom-sized files up front so the swap happens while photos are still small.
  function preloadZoomed(): void {
    if (portraitScreen.matches) return;
    const box = overview!.getBoundingClientRect();
    for (const img of overview!.querySelectorAll<HTMLImageElement>("img")) {
      const r = img.getBoundingClientRect();
      img.sizes = `${Math.ceil(r.width * zoomScale(r, box))}px`;
    }
  }

  function zoomOut(): void {
    if (!zoomedOn) return;
    overview!.style.transform = "";
    overview!.classList.remove("zoomed");
    zoomedOn.classList.remove("focus");
    zoomedOn = null;
    setTitle(null);
  }

  overview.addEventListener("click", (e) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>("a");
    const block = link?.closest<HTMLElement>(".block");
    e.preventDefault();
    if (portraitScreen.matches) return;
    if (zoomedOn) zoomOut();
    else if (block) zoomIn(block);
  });

  overview.addEventListener("pointerover", (e) => {
    if (zoomedOn) return;
    setTitle((e.target as Element).closest<HTMLAnchorElement>("a[data-title]"));
  });
  overview.addEventListener("pointerleave", () => {
    if (!zoomedOn) setTitle(null);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    zoomOut();
  });

  addEventListener("resize", zoomOut);
  if (document.readyState === "complete") preloadZoomed();
  else addEventListener("load", preloadZoomed, { once: true });
}
