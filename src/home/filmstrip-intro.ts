const BLANK_FOR = 500;
const LONGEST_WAIT = 5000;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Plays the opening once its photos are ready, then hands over to the wall. */
export async function playIntro(
  intro: HTMLElement,
  wall: HTMLElement,
): Promise<void> {
  const root = document.documentElement;
  if (!root.classList.contains("intro-playing")) {
    intro.remove();
    return;
  }

  wall.inert = true;
  wall.scrollTop = 0;
  const photos = [
    ...intro.querySelectorAll("img"),
    ...wall.querySelectorAll<HTMLImageElement>('img[loading="eager"]'),
  ].filter((img) => img.getClientRects().length > 0);
  const ready = Promise.allSettled(photos.map((img) => img.decode()));
  await Promise.all([
    wait(BLANK_FOR),
    Promise.race([ready, wait(LONGEST_WAIT)]),
  ]);

  intro.classList.add("playing");
  await Promise.allSettled(
    intro
      .getAnimations({ subtree: true })
      .map((animation) => animation.finished),
  );

  wall.inert = false;
  intro.remove();
  root.classList.remove("intro-playing");
}
