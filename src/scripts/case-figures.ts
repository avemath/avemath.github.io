// Figures and clips written in a case study's Markdown.
// Figures (.case__fig--plot, .case__fig--shot): each picture becomes a link to its full-size copy, as the
// gallery's pictures are, so a dense chart stays readable on a phone. Without script they stay plain pictures.
// Clips (figure[data-clip]): a muted, looping video with its own Play and Pause button in place of the
// browser's controls. It starts only while on screen and nothing downloads before then (preload="none").
// With reduced motion (the OS setting or the site's toggle) it never starts by itself: the poster shows,
// and the button still plays it for anyone who asks. Without script the video keeps its native controls.
import { prefersReducedMotion } from "./preferences";

export function mountCaseFigures(root: ParentNode = document) {
  root
    .querySelectorAll<HTMLImageElement>(
      ".case__prose :is(.case__fig--plot, .case__fig--shot) img",
    )
    .forEach((img) => {
      if (img.closest("a")) return;
      const a = document.createElement("a");
      a.className = "fig-zoom";
      a.href = img.currentSrc || img.src;
      img.replaceWith(a);
      a.append(img);
      const sr = document.createElement("span");
      sr.className = "sr-only";
      sr.textContent = "(opens full size)";
      a.append(sr);
    });

  root.querySelectorAll<HTMLElement>("figure[data-clip]").forEach((fig) => {
    const video = fig.querySelector("video");
    const box = fig.querySelector(".clip");
    if (!video || !box) return;
    video.removeAttribute("controls");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "clip__btn";
    // Under the clip, not on it, so it never hides part of the picture.
    box.after(btn);
    let onScreen = false;
    let held = false; // the visitor paused it, so scrolling never restarts it
    const label = () => {
      const playing = !video.paused;
      btn.textContent = playing ? "Pause" : "Play";
      btn.setAttribute(
        "aria-label",
        `${playing ? "Pause" : "Play"} the animation`,
      );
      btn.dataset.state = playing ? "playing" : "paused";
    };
    const start = () => video.play().catch(() => label());
    video.addEventListener("play", label);
    video.addEventListener("pause", label);
    btn.addEventListener("click", () => {
      if (video.paused) {
        held = false;
        start();
      } else {
        held = true;
        video.pause();
      }
    });
    new IntersectionObserver(
      ([e]) => {
        onScreen = e.isIntersecting;
        if (!onScreen) video.pause();
        else if (!held && !prefersReducedMotion()) start();
      },
      { threshold: 0.5 },
    ).observe(video);
    window.addEventListener("motionchange", (e) => {
      if ((e as CustomEvent<boolean>).detail) video.pause();
      else if (onScreen && !held) start();
    });
    label();
  });
}
