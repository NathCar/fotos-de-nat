import { preloadOnHover } from "../scripts/preload-gallery";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

/** The list of galleries that opens over the home page's photos. */
export function initGalleryMenu(
  menu: HTMLDialogElement,
  opener: HTMLElement,
): void {
  const card = menu.querySelector<HTMLElement>("[data-card]");
  const entries = [...menu.querySelectorAll<HTMLAnchorElement>("a[data-slug]")];
  const previews = menu.querySelectorAll<HTMLElement>("[data-preview]");
  let closing = false;

  function show(slug: string | undefined): void {
    for (const entry of entries)
      entry.classList.toggle("on", entry.dataset.slug === slug);
    for (const preview of previews)
      preview.classList.toggle("on", preview.dataset.preview === slug);
  }

  async function close(): Promise<void> {
    if (closing || !menu.open) return;
    closing = true;
    if (!reducedMotion.matches)
      await menu.animate({ opacity: 0 }, 200).finished.catch(() => {});
    menu.close();
    closing = false;
  }

  opener.addEventListener("click", () => {
    show(undefined);
    menu.showModal();
  });
  menu.addEventListener("click", (e) => {
    if (!card?.contains(e.target as Node)) close();
  });
  menu.addEventListener("cancel", (e) => {
    e.preventDefault();
    close();
  });
  for (const entry of entries) {
    // The list opens under the cursor, so wait for a real move before previewing.
    entry.addEventListener("pointermove", (e) => {
      if (e.movementX || e.movementY) show(entry.dataset.slug);
    });
    entry.addEventListener("focus", () => show(entry.dataset.slug));
  }

  // Coming back with the browser's Back button can restore the page with the menu open.
  addEventListener("pageshow", (e) => {
    if (e.persisted) menu.close();
  });
  preloadOnHover(entries);
}
