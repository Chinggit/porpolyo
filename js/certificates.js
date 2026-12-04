(function () {
  const track = document.querySelector("[data-certificate-track]");
  const previous = document.querySelector("[data-certificate-prev]");
  const next = document.querySelector("[data-certificate-next]");
  const toggle = document.querySelector("[data-certificate-toggle]");

  if (!track || !previous || !next || !toggle) return;

  const cards = Array.from(track.querySelectorAll(".certificate-card"));
  if (cards.length < 2) return;

  const firstCard = cards[0];

  cards.forEach((card) => {
    const clone = card.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    clone.tabIndex = -1;
    track.append(clone);
  });

  let loopWidth = 0;
  let animationFrame = 0;
  let previousFrameTime = 0;
  let isPaused = false;
  const speed = 32;

  function updateToggle() {
    toggle.textContent = isPaused ? "Resume" : "Pause";
    toggle.setAttribute(
      "aria-label",
      isPaused ? "Resume certificate scrolling" : "Pause certificate scrolling",
    );
  }

  function measureLoopWidth() {
    const clonedFirstCard = track.children[cards.length];
    loopWidth =
      clonedFirstCard.getBoundingClientRect().left - firstCard.getBoundingClientRect().left;

    if (loopWidth > 0) {
      track.scrollLeft %= loopWidth;
    }
  }

  function updateButtons() {
    const canScroll = cards.length > 1;
    previous.disabled = !canScroll;
    next.disabled = !canScroll;
  }

  function scrollTrack(direction) {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const distance = firstCard.getBoundingClientRect().width + gap;

    if (loopWidth > 0) {
      track.scrollLeft = (track.scrollLeft + direction * distance + loopWidth) % loopWidth;
    }
  }

  function animate(timestamp) {
    if (isPaused || document.hidden) {
      animationFrame = 0;
      return;
    }

    if (previousFrameTime) {
      const elapsed = Math.min(timestamp - previousFrameTime, 50);
      track.scrollLeft += (speed * elapsed) / 1000;

      if (loopWidth > 0 && track.scrollLeft >= loopWidth) {
        track.scrollLeft %= loopWidth;
      }
    }

    previousFrameTime = timestamp;
    animationFrame = window.requestAnimationFrame(animate);
  }

  function startAnimation() {
    if (isPaused || document.hidden || animationFrame) return;

    previousFrameTime = 0;
    animationFrame = window.requestAnimationFrame(animate);
  }

  function pauseAnimation() {
    isPaused = true;
    window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    previousFrameTime = 0;
    updateToggle();
  }

  function resumeAnimation() {
    isPaused = false;
    updateToggle();
    startAnimation();
  }

  previous.addEventListener("click", () => scrollTrack(-1));
  next.addEventListener("click", () => scrollTrack(1));
  toggle.addEventListener("click", () => {
    if (isPaused) {
      resumeAnimation();
    } else {
      pauseAnimation();
    }
  });
  track.addEventListener("focusin", pauseAnimation);
  track.addEventListener("focusout", (event) => {
    if (!track.contains(event.relatedTarget)) resumeAnimation();
  });
  window.addEventListener("resize", measureLoopWidth);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      previousFrameTime = 0;
    } else {
      startAnimation();
    }
  });

  measureLoopWidth();
  updateButtons();
  updateToggle();
  startAnimation();
})();
