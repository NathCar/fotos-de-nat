import { GALLERIES_URL } from "../lib/routes";

const wideScreen = matchMedia("(orientation: landscape)");

/** Clicking the empty space around a gallery's photos goes back to the galleries list. */
export function leaveOnBlank(root: HTMLElement): void {
  root.addEventListener("click", (e) => {
    if (!wideScreen.matches) return;
    if ((e.target as Element).closest("button, a, img, input")) return;
    const from = document.referrer && new URL(document.referrer);
    // Going back keeps the browser history from looping between the two pages.
    if (
      from &&
      from.origin === location.origin &&
      from.pathname.replace(/\/$/, "") === GALLERIES_URL
    )
      history.back();
    else location.assign(GALLERIES_URL);
  });
}
