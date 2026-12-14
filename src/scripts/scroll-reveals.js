/*
 * Shared, one-shot scroll reveals for the HoopsKlub homepage.
 *
 * Elements receive their hidden state before they are observed. Each group
 * shares one observer so stagger timing is calculated across the whole group
 * (rather than restarting at zero for every individual card).
 */
const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

const supportsObserver = "IntersectionObserver" in window;

const reveal = (elements, direction = "bottom", options = {}) => {
  const items = Array.from(elements);

  if (!items.length) return;

  // Without motion or IntersectionObserver, leave everything immediately visible.
  if (reduceMotion || !supportsObserver) return;

  items.forEach((element, index) => {
    const itemDirection =
      typeof direction === "function" ? direction(element, index) : direction;

    element.dataset.revealDirection = itemDirection;
    element.style.setProperty(
      "--hk-reveal-delay",
      `${index * (options.stagger ?? 130)}ms`,
    );
    element.classList.add("hk-scroll-reveal");
  });

  const observer = new IntersectionObserver(
    (entries, activeObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const element = entry.target;

        // The initial state is already painted; one frame is enough to ensure
        // the browser starts a transition rather than applying both states at once.
        requestAnimationFrame(() => {
          element.classList.add("is-revealed");
        });

        // One-shot reveals avoid flicker and repeated animations on scroll-up.
        activeObserver.unobserve(element);
      });
    },
    {
      threshold: options.threshold ?? 0.16,
      root: options.root ?? null,
      rootMargin: options.rootMargin ?? "0px 0px -12% 0px",
    },
  );

  items.forEach((element) => observer.observe(element));
};

/* HERO
 * The copy only animates once it is almost entirely in view. This keeps the
 * opening movement from firing while the hero is still entering the screen.
 */
reveal(
  document.querySelectorAll(".hero--home .hero__main, .hero--home .hero__finder"),
  "bottom",
  {
    threshold: 0.9,
    rootMargin: "0px",
    stagger: 140,
  },
);

/* WHO WE ARE */
reveal(document.querySelectorAll(".who-we-are__intro"), "left", {
  threshold: 0.18,
});

reveal(document.querySelectorAll(".who-we-are__stat"), "right", {
  threshold: 0.18,
  stagger: 110,
});

/* PROGRAMS */
reveal(document.querySelectorAll(".programs__header"), "bottom", {
  threshold: 0.18,
});

reveal(
  document.querySelectorAll(".program-card"),
  (_card, index) => (index % 2 === 0 ? "left" : "right"),
  {
    threshold: 0.18,
    stagger: 170,
  },
);

/* LOCATIONS */
reveal(document.querySelectorAll(".locations__header"), "bottom", {
  threshold: 0.18,
});

reveal(document.querySelectorAll(".location-card"), "bottom", {
  threshold: 0.16,
  stagger: 180,
});

/* COACHES */
reveal(document.querySelectorAll(".coaches__header"), "bottom", {
  threshold: 0.18,
});

const coachTrack = document.querySelector(".coaches__track");

if (coachTrack) {
  reveal(coachTrack.querySelectorAll(".coach-card"), "right", {
    root: coachTrack,
    rootMargin: "0px -8% 0px 0px",
    threshold: 0.08,
    stagger: 100,
  });
}

reveal(document.querySelectorAll(".coaches__empty"), "bottom", {
  threshold: 0.18,
});

/* TESTIMONIALS */
reveal(document.querySelectorAll(".testimonials__header"), "bottom", {
  threshold: 0.18,
});

reveal(document.querySelectorAll(".testimonials__coming-soon"), "bottom", {
  threshold: 0.16,
});
