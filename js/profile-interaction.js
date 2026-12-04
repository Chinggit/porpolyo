(function () {
  const portrait = document.querySelector("[data-interactive-portrait]");
  if (!portrait) return;

  const directions = [
    "center",
    "up",
    "down",
    "left",
    "right",
    "up-left",
    "up-right",
    "down-left",
    "down-right",
  ];
  const images = new Map();
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let currentDirection = "center";
  let touchPointerId = null;
  let touchResetTimer;

  function showDirection(direction) {
    currentDirection = direction;
    const image = images.get(direction);

    if (image && image.complete && image.naturalWidth > 0) {
      portrait.src = image.src;
    }
  }

  directions.forEach((direction) => {
    const image = new Image();
    image.addEventListener("load", () => {
      if (direction === currentDirection) showDirection(direction);
    });
    image.src = `images/moving-pic/${direction}.webp`;
    images.set(direction, image);
  });

  function handlePointerMove(event) {
    if (reducedMotion.matches) {
      showDirection("center");
      return;
    }

    if (event.pointerType === "touch") {
      if (event.pointerId !== touchPointerId) return;
    } else if (!finePointer.matches) {
      showDirection("center");
      return;
    }

    window.clearTimeout(touchResetTimer);
    const bounds = portrait.getBoundingClientRect();
    const offsetX = event.clientX - (bounds.left + bounds.width / 2);
    const offsetY = event.clientY - (bounds.top + bounds.height / 2);
    const horizontal =
      offsetX < -bounds.width * 0.18 ? "left" : offsetX > bounds.width * 0.18 ? "right" : "";
    const vertical =
      offsetY < -bounds.height * 0.18 ? "up" : offsetY > bounds.height * 0.18 ? "down" : "";
    const direction =
      vertical && horizontal ? `${vertical}-${horizontal}` : vertical || horizontal || "center";

    showDirection(direction);
  }

  portrait.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch" || reducedMotion.matches) return;

    touchPointerId = event.pointerId;
    window.clearTimeout(touchResetTimer);
    handlePointerMove(event);
  });

  window.addEventListener("pointerup", (event) => {
    if (event.pointerId !== touchPointerId) return;

    touchPointerId = null;
    touchResetTimer = window.setTimeout(() => showDirection("center"), 900);
  });

  window.addEventListener("pointercancel", (event) => {
    if (event.pointerId !== touchPointerId) return;

    touchPointerId = null;
    window.clearTimeout(touchResetTimer);
    showDirection("center");
  });

  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  document.addEventListener("pointerleave", () => showDirection("center"));
  window.addEventListener("blur", () => showDirection("center"));

  if (typeof reducedMotion.addEventListener === "function") {
    reducedMotion.addEventListener("change", (event) => {
      if (event.matches) showDirection("center");
    });
  }
})();
