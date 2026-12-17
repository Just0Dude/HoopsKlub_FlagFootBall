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
const revealGroups = [];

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
      `${index * (options.stagger ?? 280)}ms`,
    );
  });

  // Construct the observer before hiding anything. If observer creation fails,
  // the cards remain visible instead of being stranded in a hidden state.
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
      threshold: options.threshold ?? 0.14,
      root: options.root ?? null,
      rootMargin: options.rootMargin ?? "0px 0px -20% 0px",
    },
  );

  items.forEach((element) => {
    element.classList.add("hk-scroll-reveal");
    observer.observe(element);
  });
  revealGroups.push({ items, observer });
}

/* PROGRAMS — alternate cards fly/fade in from the left and right. */
reveal(
  document.querySelectorAll(".program-card"),
  (_card, index) => (index % 2 === 0 ? "left" : "right"),
  {
    threshold: 0.18,
    rootMargin: "0px 0px -25% 0px",
    stagger: 650,
  },
);

/* LOCATIONS */
reveal(document.querySelectorAll(".location-card"), "bottom", {
  threshold: 0.18,
  rootMargin: "0px 0px -25% 0px",
  stagger: 600,
});

/* COACHES — reveal the visible cards as the section enters the page.
   Each card starts to the right of its final position and settles into the
   horizontal track in sequence. Later cards reveal as they scroll into view. */
const coachTrack = document.querySelector(".coaches__track");

if (coachTrack) {
  reveal(coachTrack.querySelectorAll(".coach-card"), "right", {
    // Use the page viewport, not the horizontally scrolling track, as the
    // observer root so the entrance is tied to scrolling down to Coaches.
    root: null,
    rootMargin: "0px 0px -18% 0px",
    threshold: 0.12,
    stagger: 180,
  });
}


/*
 * Back-to-top: wait until the smooth scroll has actually reached the top
 * before resetting. This prevents currently visible cards from immediately
 * revealing again while the page is still travelling upward.
 */
let returningToTop = false;
let topScrollHandler = null;

document.querySelector(".hk-footer__back-to-top")?.addEventListener("click", (event) => {
  event.preventDefault();

  if (window.scrollY <= 2) {
    window.dispatchEvent(new CustomEvent("hk:reset-section-animations"));
    window.scrollTo({ top: 0, behavior: "auto" });
    return;
  }

  if (returningToTop) return;
  returningToTop = true;

  topScrollHandler = () => {
    if (window.scrollY > 2) return;

    window.removeEventListener("scroll", topScrollHandler);
    topScrollHandler = null;
    returningToTop = false;

    // Let the browser finish the final scroll/layout frame before observers
    // are re-armed, so off-screen sections wait for the next downward scroll.
    requestAnimationFrame(() => {
      window.dispatchEvent(new CustomEvent("hk:reset-section-animations"));
    });
  };

  window.addEventListener("scroll", topScrollHandler, { passive: true });
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
});

window.addEventListener("hk:reset-section-animations", () => {
  revealGroups.forEach(({ items, observer }) => {
    items.forEach((element) => {
      element.classList.remove("is-revealed");
      observer.unobserve(element);
    });

    // Re-arm all cards. IntersectionObserver will reveal each one again
    // only when it enters the viewport on the next downward scroll.
    requestAnimationFrame(() => {
      items.forEach((element) => observer.observe(element));
    });
  });
});
