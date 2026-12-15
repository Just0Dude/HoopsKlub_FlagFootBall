const whoSection = document.querySelector<HTMLElement>(".who-we-are");
  const whoIntro = whoSection?.querySelector<HTMLElement>(".who-we-are__intro");
  const footballTarget = whoSection?.querySelector<HTMLElement>(".who-we-are__football-target");
  const footballFlight = whoSection?.querySelector<SVGSVGElement>(".who-we-are__football-flight");
  const footballTrail = footballFlight?.querySelector<SVGPathElement>(".who-we-are__football-trail");
  const football = footballFlight?.querySelector<SVGGElement>(".who-we-are__football");
  const reduceFootballMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (whoSection && whoIntro && footballTarget && footballFlight && footballTrail && football && !reduceFootballMotion) {
    let flightFrame = 0;

    const updateFootballFlight = () => {
      cancelAnimationFrame(flightFrame);
      flightFrame = requestAnimationFrame(() => {
        const sectionRect = whoSection.getBoundingClientRect();
        const introRect = whoIntro.getBoundingClientRect();
        const targetRect = footballTarget.getBoundingClientRect();
        const sectionWidth = whoSection.clientWidth;
        const sectionHeight = whoSection.clientHeight;
        const viewportHeight = window.innerHeight;
        const isInSection = sectionRect.bottom > 0 && sectionRect.top < viewportHeight;

        footballFlight.setAttribute("viewBox", `0 0 ${sectionWidth} ${sectionHeight}`);

        // The trail is layered under the text in CSS, so it stays visible
        // through the section while the text itself renders cleanly above it.

        // Keep the starting point fixed while raising the flight path.
        const targetX = targetRect.left + targetRect.width / 2 - sectionRect.left;
        const targetY = targetRect.top + targetRect.height / 2 - sectionRect.top;
        const startX = sectionWidth + 28;
        const startY = Math.max(18, Math.min(sectionHeight - 18, targetY - 450));
        const trajectoryY = targetY - 140;

        // Calculate a higher straight trajectory without moving its start.
        const slope = (trajectoryY - startY) / (startX - targetX);
        const endX = -72;
        const endY = trajectoryY + (targetX - endX) * slope;

        // The football travels from the section's right edge to its far edge
        // as the section scrolls through the viewport.
        // Begin only when the Who We Are intro enters the viewport.
        // The starting position stays fixed; the full flight finishes as the
        // section leaves the viewport.
        const introOffset = introRect.top - sectionRect.top;
        const flightDistance = sectionHeight + viewportHeight - introOffset;
        const progress = Math.max(
          0,
          Math.min(1, (viewportHeight - introRect.top) / flightDistance),
        );
        const ballX = startX + (endX - startX) * progress;
        const ballY = startY + (endY - startY) * progress;

        footballFlight.style.opacity = isInSection && progress > 0 ? "1" : "0";
        // Rotate the ball to match the dashed trajectory at every responsive angle.
        // The SVG image is centered on the group origin, so rotation keeps it on-path.
        const trajectoryAngle = Math.atan2(endY - startY, endX - startX) * (180 / Math.PI) + 42;
        football.setAttribute(
          "transform",
          `translate(${ballX} ${ballY}) rotate(${trajectoryAngle})`,
        );

        // Keep the trail anchored to the section edge and let it remain
        // fully drawn after the football has travelled beyond the far edge.
        footballTrail.setAttribute(
          "d",
          progress > 0 ? `M ${startX} ${startY} L ${ballX} ${ballY}` : "",
        );
        footballTrail.style.opacity = progress > 0 ? "1" : "0";
      });
    };

    window.addEventListener("scroll", updateFootballFlight, { passive: true });
    window.addEventListener("resize", updateFootballFlight);
    updateFootballFlight();
  }

  const stats = document.querySelector<HTMLElement>(".who-we-are__stats");
  const statItems = Array.from(
    document.querySelectorAll<HTMLElement>(".who-we-are__stat"),
  );

  if (stats && statItems.length) {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // Keep the final values visible if the section is never animated.
    stats.classList.add("who-we-are__stats--ready");

    const animateCount = (element: HTMLElement, target: number) => {
      if (reducedMotion) {
        element.textContent = String(target);
        return;
      }

      const duration = 1250;
      const start = performance.now();

      const update = (now: number) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 4);
        element.textContent = String(Math.round(target * eased));

        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          element.textContent = String(target);
        }
      };

      requestAnimationFrame(update);
    };

    statItems.forEach((item, index) => {
      const number = item.querySelector<HTMLElement>(".who-we-are__number");
      const target = Number(number?.textContent.trim());

      if (!number || !Number.isFinite(target)) return;

      item.style.setProperty("--stat-delay", `${index * 110}ms`);
      item.dataset.countTarget = String(target);
      number.textContent = "0";
    });

    const revealStats = () => {
      statItems.forEach((item) => {
        if (item.classList.contains("is-visible")) return;

        item.classList.add("is-visible");
        const number = item.querySelector<HTMLElement>(".who-we-are__number");
        const target = Number(item.dataset.countTarget);

        if (number && Number.isFinite(target)) {
          animateCount(number, target);
        }
      });
    };

    let statsObserver;

    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealStats();
    } else {
      statsObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            revealStats();
            statsObserver.unobserve(stats);
          }
        },
        { threshold: 0.3 },
      );

      statsObserver.observe(stats);
    }

    window.addEventListener("hk:reset-section-animations", () => {
      if (reducedMotion) return;

      statItems.forEach((item) => {
        item.classList.remove("is-visible");
        const number = item.querySelector<HTMLElement>(".who-we-are__number");
        if (number) number.textContent = "0";
      });

      // Re-observe the stats group so its count-up entrance can play again.
      statsObserver?.unobserve(stats);
      requestAnimationFrame(() => statsObserver?.observe(stats));
    });
  }
