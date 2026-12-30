/** Turns the site name and gallery title white while a photo is behind them. */
export function initStory(root: HTMLElement): void {
  const labels = document.querySelectorAll<HTMLElement>(
    ".bar .nav-item, .bar .title",
  );
  const text = document.createRange();
  let frame = 0;

  const update = () => {
    frame = 0;
    for (const label of labels) {
      text.selectNodeContents(label);
      const { left, top, height } = text.getBoundingClientRect();
      // Not the middle: on phones that falls in the gap between two photos.
      const behind = document.elementsFromPoint(left, top + height / 2);
      label.classList.toggle(
        "over-photo",
        behind.some((el) => el.matches(".item") && root.contains(el)),
      );
    }
  };
  const schedule = () => {
    frame ||= requestAnimationFrame(update);
  };

  root.addEventListener("scroll", schedule, { passive: true });
  new ResizeObserver(schedule).observe(root);
}
