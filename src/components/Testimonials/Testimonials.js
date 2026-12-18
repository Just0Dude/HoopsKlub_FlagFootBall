const testimonialsSection = document.querySelector("#testimonials");

if (testimonialsSection) {
  if ("IntersectionObserver" in window) {
    const testimonialsObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          testimonialsSection.classList.add("is-visible");
          testimonialsObserver.disconnect();
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" },
    );

    testimonialsObserver.observe(testimonialsSection);
  } else {
    testimonialsSection.classList.add("is-visible");
  }
}
