const navbar = document.querySelector<HTMLElement>(".navbar");
const mobileMenu =
  document.querySelector<HTMLDetailsElement>(".navbar__mobile");

if (navbar) {
  let lastScrollY = window.scrollY;

  const scrollThreshold = 120;
  const scrollSensitivity = 8;

  window.addEventListener(
    "scroll",
    () => {
      const currentScrollY = window.scrollY;
      const scrollDifference = currentScrollY - lastScrollY;

      if (currentScrollY <= scrollThreshold || mobileMenu?.open) {
        navbar.classList.remove("navbar--hidden");
      } else if (scrollDifference > scrollSensitivity) {
        navbar.classList.add("navbar--hidden");
      } else if (scrollDifference < -scrollSensitivity) {
        navbar.classList.remove("navbar--hidden");
      }

      lastScrollY = currentScrollY;
    },
    { passive: true },
  );
}

/* Close the native mobile menu after a visitor selects a destination. */
mobileMenu?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mobileMenu.open = false;
  });
});
