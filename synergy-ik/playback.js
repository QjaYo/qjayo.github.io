// Keep the comparisons in view moving without playing all twelve clips at once.
const clips = [...document.querySelectorAll("video")];
const toggle = document.querySelector("#playback");
const visible = new Set();
const held = new Set();
let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;

function update(video) {
  if (playing && visible.has(video) && !held.has(video)) {
    // Native controls remain available when a browser declines autoplay.
    video.play().catch(() => {});
  } else {
    video.pause();
  }
}

function labelButton() {
  toggle.textContent = playing ? "Pause all" : "Play all";
  toggle.classList.toggle("paused", !playing);
}

const observer = new IntersectionObserver(entries => {
  for (const { target, intersectionRatio } of entries) {
    if (intersectionRatio >= 0.25) visible.add(target);
    else visible.delete(target);
    update(target);
  }
}, { threshold: 0.25 });

for (const video of clips) {
  video.addEventListener("pause", () => {
    if (playing && visible.has(video)) held.add(video);
  });
  video.addEventListener("play", () => held.delete(video));
  observer.observe(video);
}

toggle.addEventListener("click", () => {
  playing = !playing;
  held.clear();
  clips.forEach(update);
  labelButton();
});
labelButton();
toggle.hidden = false;
