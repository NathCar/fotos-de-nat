/** Turns vertical mouse-wheel movement into sideways scrolling, unless `skip()` says not to. */
export function wheelSideways(
  el: HTMLElement,
  skip: () => boolean = () => false,
): void {
  el.addEventListener(
    "wheel",
    (e) => {
      if (skip() || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    },
    { passive: false },
  );
}
