import { wheelSideways } from "../scripts/wheel-sideways";

type LayerName = "overview" | "featured";

const portraitScreen = matchMedia("(orientation: portrait)");
const ZOOM = 0.4;
const PORTRAIT_ZOOM = 0.7;

export function initHome(root: HTMLElement): void {
  const layers = new Map(
    Array.from(root.querySelectorAll<HTMLElement>("[data-layer]")).map((el) => [
      el.dataset.layer as LayerName,
      el,
    ]),
  );
  const overview = layers.get("overview");
  const featuredRow = root.querySelector<HTMLElement>("[data-featured-row]");
  const title = document.querySelector<HTMLAnchorElement>("[data-nav-title]");
  if (!overview || !title) return;

  let active: LayerName = "overview";
  let zoomedOn: HTMLElement | null = null;

  function show(name: LayerName): void {
    active = name;
    zoomOut();
    for (const [key, el] of layers) {
      const on = key === name;
      el.classList.toggle("active", on);
      el.inert = !on;
    }
    setTitle(null);
  }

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

  // The greyed-out latest gallery sits under the grid; clicking one of its photos opens it.
  function openLatestUnder(e: MouseEvent): boolean {
    // The layer is inert, so hit-testing skips it; match by position instead.
    const link = Array.from(
      root.querySelectorAll<HTMLAnchorElement>("[data-featured] a"),
    ).find((a) => {
      const r = a.getBoundingClientRect();
      return (
        e.clientX >= r.left &&
        e.clientX <= r.right &&
        e.clientY >= r.top &&
        e.clientY <= r.bottom
      );
    });
    if (link) location.href = link.href;
    return Boolean(link);
  }

  overview.addEventListener("click", (e) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>("a");
    const block = link?.closest<HTMLElement>(".block");
    if (portraitScreen.matches) {
      if (!link && !openLatestUnder(e)) show("featured");
      return;
    }
    e.preventDefault();
    if (zoomedOn) zoomOut();
    else if (block) zoomIn(block);
    else if (!openLatestUnder(e)) show("featured");
  });

  layers.get("featured")?.addEventListener("click", (e) => {
    if (!(e.target as Element).closest("a")) show("overview");
  });

  for (const layer of layers.values()) {
    layer.addEventListener("pointerover", (e) => {
      if (zoomedOn) return;
      setTitle(
        (e.target as Element).closest<HTMLAnchorElement>("a[data-title]"),
      );
    });
    layer.addEventListener("pointerleave", () => {
      if (!zoomedOn) setTitle(null);
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (zoomedOn) zoomOut();
    else if (active === "featured") show("overview");
  });

  addEventListener("resize", zoomOut);
  if (featuredRow) wheelSideways(featuredRow, () => portraitScreen.matches);

  root.dataset.enhanced = "";
  show("overview");
  if (document.readyState === "complete") preloadZoomed();
  else addEventListener("load", preloadZoomed, { once: true });
}
