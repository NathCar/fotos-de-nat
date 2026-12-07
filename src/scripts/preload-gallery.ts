const done = new Set<string>();

/** Starts downloading a gallery's first photos, so they are ready when its page fades in. */
async function preload(href: string): Promise<void> {
  if (done.has(href)) return;
  done.add(href);
  try {
    const html = await (await fetch(href)).text();
    const doc = new DOMParser().parseFromString(html, "text/html");
    doc
      .querySelectorAll<HTMLImageElement>('[data-gallery] img[loading="eager"]')
      .forEach((source) => {
        const img = new Image();
        // Same sizes and srcset as the gallery page, so the browser picks the same file.
        img.sizes = source.sizes;
        img.srcset = source.srcset;
        img.src = source.src;
      });
  } catch {
    done.delete(href);
  }
}

export function preloadOnHover(links: Iterable<HTMLAnchorElement>): void {
  for (const link of links)
    link.addEventListener("pointerenter", () => preload(link.href), {
      once: true,
    });
}
