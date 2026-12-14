/* =========================================
   COACHES CAROUSEL
========================================= */

document.querySelectorAll(".coaches__carousel").forEach((carousel) => {
  const track = carousel.querySelector(".coaches__track");

  const cards = Array.from(carousel.querySelectorAll("[data-coach-card]"));

  const progressFill = carousel.querySelector(".coaches__progress-fill");

  const progressTrack = carousel.querySelector(".coaches__progress-track");

  const currentCounter = carousel.querySelector(".coaches__current");

  const previousButton = carousel.querySelector("[data-coach-previous]");
  const nextButton = carousel.querySelector("[data-coach-next]");

  if (
    !(track instanceof HTMLElement) ||
    !(progressFill instanceof HTMLElement) ||
    !(progressTrack instanceof HTMLElement) ||
    !(currentCounter instanceof HTMLElement) ||
    cards.length === 0
  ) {
    return;
  }

  /* =========================================
     SETTINGS
  ========================================= */

  const duration = 7000;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  let activeIndex = 0;
  let timer;
  let remaining = duration;
  let startedAt = 0;
  let paused = reducedMotion;
  let scrollFrame = 0;

  /* =========================================
     UPDATE ACTIVE CARD
  ========================================= */

  const updateActiveCard = (index, shouldScroll = true) => {
    activeIndex = (index + cards.length) % cards.length;

    cards.forEach((card, cardIndex) => {
      card.classList.toggle("is-active", cardIndex === activeIndex);
    });

    currentCounter.textContent = String(activeIndex + 1).padStart(2, "0");

    const progress = Math.round(((activeIndex + 1) / cards.length) * 100);

    progressTrack.setAttribute("aria-valuenow", String(progress));

    if (shouldScroll) {
      const activeCard = cards[activeIndex];

      track.scrollTo({
        left: activeCard.offsetLeft,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    }

    resetTimer();
  };

  /* =========================================
     PROGRESS ANIMATION
  ========================================= */

  const startProgress = () => {
    progressFill.style.transition = "none";
    progressFill.style.width = "0%";

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (paused) return;

        progressFill.style.transition = `width ${remaining}ms linear`;

        progressFill.style.width = "100%";
      });
    });

    startedAt = Date.now();

    timer = setTimeout(() => {
      updateActiveCard(activeIndex + 1);
    }, remaining);
  };

  /* =========================================
     TIMER CONTROLS
  ========================================= */

  const stopTimer = () => {
    if (timer) {
      clearTimeout(timer);
      timer = undefined;
    }

    if (startedAt) {
      remaining = Math.max(0, remaining - (Date.now() - startedAt));

      startedAt = 0;
    }

    progressFill.style.transition = "none";
  };

  const resetTimer = () => {
    if (timer) {
      clearTimeout(timer);
      timer = undefined;
    }

    remaining = duration;
    startedAt = 0;

    if (!paused && cards.length > 1) {
      startProgress();
    }
  };

  let pointerInside = false;
  let focusWithin = false;

  const pauseForInteraction = () => {
    if (!paused) {
      paused = true;
      stopTimer();
    }

    // Every new interaction starts the next automatic advance from a
    // full interval, rather than resuming a partially elapsed timer.
    remaining = duration;
    progressFill.style.transition = "none";
    progressFill.style.width = "0%";
  };

  const resumeWhenIdle = () => {
    if (pointerInside || focusWithin || !paused || reducedMotion) return;

    paused = false;
    remaining = duration;

    if (cards.length > 1) {
      startProgress();
    }
  };

  /* =========================================
     PAUSE WHILE INTERACTING
  ========================================= */

  carousel.addEventListener("pointerenter", () => {
    pointerInside = true;
    pauseForInteraction();
  });

  carousel.addEventListener("pointerleave", () => {
    pointerInside = false;
    resumeWhenIdle();
  });

  carousel.addEventListener("focusin", () => {
    focusWithin = true;
    pauseForInteraction();
  });

  carousel.addEventListener("focusout", (event) => {
    const nextTarget = event.relatedTarget;

    if (!(nextTarget instanceof Node) || !carousel.contains(nextTarget)) {
      focusWithin = false;
      resumeWhenIdle();
    }
  });

  /* =========================================
     PREVIOUS / NEXT BUTTONS
  ========================================= */

  previousButton?.addEventListener("click", () => {
    updateActiveCard(activeIndex - 1);
  });

  nextButton?.addEventListener("click", () => {
    updateActiveCard(activeIndex + 1);
  });

  /* =========================================
     HORIZONTAL MOUSE WHEEL
  ========================================= */

  track.addEventListener(
    "wheel",
    (event) => {
      const canScroll = track.scrollWidth > track.clientWidth;

      if (!canScroll) return;

      event.preventDefault();

      track.scrollBy({
        left:
          Math.abs(event.deltaX) > Math.abs(event.deltaY)
            ? event.deltaX
            : event.deltaY,
        behavior: "auto",
      });
    },
    { passive: false },
  );

  /* =========================================
     KEYBOARD NAVIGATION
  ========================================= */

  track.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      updateActiveCard(activeIndex + 1);
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      updateActiveCard(activeIndex - 1);
    }
  });

  /* =========================================
     MANUAL SCROLL DETECTION
  ========================================= */

  track.addEventListener(
    "scroll",
    () => {
      if (scrollFrame) {
        cancelAnimationFrame(scrollFrame);
      }

      scrollFrame = requestAnimationFrame(() => {
        const trackLeft = track.getBoundingClientRect().left;

        const focusPoint = trackLeft + 2;

        let closestIndex = 0;
        let closestDistance = Infinity;

        cards.forEach((card, index) => {
          const rect = card.getBoundingClientRect();

          const distance = Math.abs(rect.left - focusPoint);

          if (distance < closestDistance) {
            closestDistance = distance;
            closestIndex = index;
          }
        });

        if (closestIndex !== activeIndex) {
          activeIndex = closestIndex;

          cards.forEach((card, index) => {
            card.classList.toggle("is-active", index === activeIndex);
          });

          currentCounter.textContent = String(activeIndex + 1).padStart(2, "0");

          const progress = Math.round(((activeIndex + 1) / cards.length) * 100);

          progressTrack.setAttribute("aria-valuenow", String(progress));

          resetTimer();
        }
      });
    },
    { passive: true },
  );

  /* =========================================
     START CAROUSEL
  ========================================= */

  updateActiveCard(0, false);
});
