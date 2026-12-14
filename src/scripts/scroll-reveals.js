// Shared scroll-triggered reveals for the homepage cards.
// Elements reveal once when they enter the visible area; observers are
// disconnected per element so the animation never replays on scroll-back.
const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

if (!reduceMotion && "IntersectionObserver" in window) {
  const reveal = (elements, direction, options = {}) => {
    const items = Array.from(elements);

    if (!items.length) return;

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
          element.dataset.revealDirection = direction;
          element.classList.add("hk-scroll-reveal", "is-revealed");

          activeObserver.unobserve(element);
        });
      },
      {
        threshold: options.threshold ?? 0.12,
        root: options.root ?? null,
        rootMargin: options.rootMargin ?? "0px 0px -8% 0px",
      },
    );

    items.forEach((element) => {
      element.dataset.revealDirection = direction;
      element.classList.add("hk-scroll-reveal");
      observer.observe(element);
    });
  };

  // Programs: alternate the two cards from left and right.
  const programCards = document.querySelectorAll(".program-card");
  programCards.forEach((card, index) => {
    reveal([card], index % 2 === 0 ? "left" : "right", {
      stagger: 0,
      threshold: 0.16,
    });
  });

  // Locations: each card rises into view with a short stagger.
  reveal(document.querySelectorAll(".location-card"), "bottom", {
    stagger: 150,
    threshold: 0.14,
  });

  // Coaches: reveal cards from the right as they enter the carousel viewport.
  const coachTrack = document.querySelector(".coaches__track");
  if (coachTrack) {
    reveal(
      coachTrack.querySelectorAll(".coach-card"),
      "right",
      {
        root: coachTrack,
        rootMargin: "0px",
        threshold: 0.08,
        stagger: 115,
      },
    );
  }
}
