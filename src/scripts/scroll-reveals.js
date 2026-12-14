// Shared scroll-triggered reveals for homepage cards.
// Apply the hidden starting state before observing so the browser has a
// rendered starting frame to transition from when an element enters view.
const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

if (!reduceMotion && "IntersectionObserver" in window) {
  const reveal = (elements, direction, options = {}) => {
    const items = Array.from(elements);

    if (!items.length) return;

    // Set the initial state immediately, before the observer can fire.
    items.forEach((element) => {
      element.dataset.revealDirection = direction;
      element.classList.add("hk-scroll-reveal");
    });

    const observer = new IntersectionObserver(
      (entries, activeObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const element = entry.target;
          const index = items.indexOf(element);

          element.style.setProperty(
            "--hk-reveal-delay",
            `${index * (options.stagger ?? 110)}ms`,
          );

          // Only change the revealed state here; the hidden state has
          // already had time to paint, allowing the CSS transition to run.
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              element.classList.add("is-revealed");
            });
          });

          activeObserver.unobserve(element);
        });
      },
      {
        threshold: options.threshold ?? 0.12,
        root: options.root ?? null,
        rootMargin: options.rootMargin ?? "0px 0px -8% 0px",
      },
    );

    items.forEach((element) => observer.observe(element));
  };

  // Programs: first card from the left, second card from the right.
  const programCards = document.querySelectorAll(".program-card");
  programCards.forEach((card, index) => {
    reveal([card], index % 2 === 0 ? "left" : "right", {
      threshold: 0.16,
    });
  });

  // Locations: cards rise from the bottom in a staggered sequence.
  reveal(document.querySelectorAll(".location-card"), "bottom", {
    stagger: 150,
    threshold: 0.14,
  });

  // Coaches: each card enters from the right as it becomes visible
  // inside the horizontally scrollable carousel.
  const coachTrack = document.querySelector(".coaches__track");
  if (coachTrack) {
    reveal(coachTrack.querySelectorAll(".coach-card"), "right", {
      root: coachTrack,
      rootMargin: "0px",
      threshold: 0.08,
      stagger: 90,
    });
  }
}
