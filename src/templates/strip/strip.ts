import { wheelSideways } from "../../scripts/wheel-sideways";

const portraitScreen = matchMedia("(orientation: portrait)");

export function initStrip(root: HTMLElement): void {
  const row = root.querySelector<HTMLElement>("[data-row]");
  if (!row) return;
  const toggles = Array.from(
    row.querySelectorAll<HTMLButtonElement>("button[aria-pressed]"),
  );
  let frame = 0;

  // The row scrolls sideways on wide screens and down on phones; photos grow along the other axis.
  const axis = () =>
    portraitScreen.matches
      ? ({
          size: "width",
          start: "top",
          length: "height",
          scroll: "scrollTop",
        } as const)
      : ({
          size: "height",
          start: "left",
          length: "width",
          scroll: "scrollLeft",
        } as const);

  function setOpen(btn: HTMLButtonElement, open: boolean): void {
    btn.setAttribute("aria-pressed", String(open));
    btn.setAttribute(
      "aria-label",
      btn
        .getAttribute("aria-label")!
        .replace(/^\w+/, open ? "Shrink" : "Enlarge"),
    );
    const img = btn.querySelector("img");
    // Widening sizes makes the browser fetch a sharper file for the bigger photo.
    if (open && img && btn.dataset.sizesOpen) {
      img.loading = "eager";
      img.sizes = btn.dataset.sizesOpen;
    }
  }

  function centeredScroll(btn: HTMLElement): number {
    const { start, length, scroll } = axis();
    const b = btn.getBoundingClientRect();
    const r = row!.getBoundingClientRect();
    return row![scroll] + b[start] + b[length] / 2 - (r[start] + r[length] / 2);
  }

  // Scrolls in step with the CSS transition, so growing and centring happen together.
  function follow(btn: HTMLButtonElement): void {
    cancelAnimationFrame(frame);
    const { size, scroll } = axis();
    void getComputedStyle(btn)[size]; // flush styles so the transition exists
    const resize = btn
      .getAnimations()
      .find(
        (a): a is CSSTransition =>
          a instanceof CSSTransition && a.transitionProperty === size,
      );
    if (!resize) {
      row![scroll] = centeredScroll(btn);
      return;
    }
    const [from, to] = (resize.effect as KeyframeEffect)
      .getKeyframes()
      .map((k) => parseFloat(String(k[size])));
    const offset = centeredScroll(btn) - row![scroll];
    const step = () => {
      const now = btn.getBoundingClientRect()[size];
      const progress = to === from ? 1 : (now - from) / (to - from);
      row![scroll] = centeredScroll(btn) - offset * (1 - progress);
      if (resize.playState !== "finished" && resize.playState !== "idle")
        frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  toggles.forEach((btn) => {
    btn.addEventListener("click", () => {
      const opening = btn.getAttribute("aria-pressed") !== "true";
      toggles.forEach((other) => {
        if (other !== btn && other.getAttribute("aria-pressed") === "true")
          setOpen(other, false);
      });
      setOpen(btn, opening);
      follow(btn);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || e.defaultPrevented) return;
    const open = toggles.find((b) => b.getAttribute("aria-pressed") === "true");
    if (!open) return;
    e.preventDefault();
    setOpen(open, false);
    follow(open);
  });

  // Letting the visitor take over mid-animation feels better than fighting their scroll.
  for (const type of ["pointerdown", "touchstart", "wheel"])
    row.addEventListener(type, () => cancelAnimationFrame(frame), {
      passive: true,
    });

  wheelSideways(row, () => portraitScreen.matches);
}
