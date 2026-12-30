/** Moves the two columns in opposite directions as the visitor scrolls. */
export function initWall(wall: HTMLElement): void {
  let queued = false;

  function update(): void {
    queued = false;
    const range = wall.scrollHeight - wall.clientHeight;
    const progress = range > 0 ? wall.scrollTop / range : 0;
    wall.style.setProperty("--p", String(Math.min(1, Math.max(0, progress))));
  }

  function queue(): void {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  wall.addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  update();

  const loadRest = () => {
    for (const img of wall.querySelectorAll("img")) img.loading = "eager";
  };
  if (document.readyState === "complete") loadRest();
  else addEventListener("load", loadRest, { once: true });
}
