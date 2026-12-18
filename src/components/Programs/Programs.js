/* Filter programs from the Hero finder and individual Location cards. */
const programCards = Array.from(document.querySelectorAll("[data-program-card]"));
const filterStatus = document.querySelector("[data-program-filter-status]");
const filterMessage = document.querySelector("[data-program-filter-message]");
const clearFilterButton = document.querySelector("[data-program-filter-clear]");

const normalizeLocation = (value) =>
  String(value ?? "").trim().replace(/\s+/g, " ").toLocaleLowerCase();

const filterProgramsByLocation = (location) => {
  const selectedLocation = String(location ?? "").trim();
  const normalizedLocation = normalizeLocation(selectedLocation);
  let visibleCount = 0;

  programCards.forEach((card) => {
    const cardLocation = normalizeLocation(card.dataset.programLocation);
    const matches = !normalizedLocation || cardLocation === normalizedLocation;
    card.hidden = !matches;
    if (matches) visibleCount += 1;
  });

  if (filterStatus) filterStatus.hidden = !normalizedLocation;
  if (filterMessage && normalizedLocation) {
    filterMessage.textContent = visibleCount
      ? `Showing ${visibleCount} ${visibleCount === 1 ? "program" : "programs"} for ${selectedLocation}.`
      : `No programs are currently listed for ${selectedLocation}.`;
  }
};

document.querySelectorAll("[data-program-finder]").forEach((button) => {
  button.addEventListener("click", () => {
    const select = document.querySelector("[data-program-location-select]");
    filterProgramsByLocation(select instanceof HTMLSelectElement ? select.value : "");
  });
});

document.querySelectorAll("[data-location-program-link]").forEach((link) => {
  link.addEventListener("click", () => {
    filterProgramsByLocation(link.dataset.locationProgramLink);
  });
});

clearFilterButton?.addEventListener("click", () => {
  filterProgramsByLocation("");
});

const openButtons = document.querySelectorAll("[data-dialog-target]");
const closeButtons = document.querySelectorAll("[data-dialog-close]");

openButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const dialogId = button.dataset.dialogTarget;
    const dialog = document.getElementById(dialogId);

    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  });
});

closeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    button.closest("dialog")?.close();
  });
});

document.querySelectorAll(".program-dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
});


// Scramble the "GAME" heading only when the Programs section scrolls into view.
const gameLetters = document.querySelectorAll(
  ".programs__game-letter",
);

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

if (gameLetters.length && !prefersReducedMotion) {
  const finalLetters = Array.from(gameLetters, (letter) =>
    letter.textContent.trim(),
  );
  // Use uppercase alphabetic characters only—never digits or symbols.
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  let scrambleTimeouts = [];
  let scrambleIntervals = [];
  let gameObserver;
  let gameHasPlayed = false;

  const clearGameScramble = () => {
    scrambleTimeouts.forEach(window.clearTimeout);
    scrambleIntervals.forEach(window.clearInterval);
    scrambleTimeouts = [];
    scrambleIntervals = [];
  };

  const startGameScramble = () => {
    if (gameHasPlayed) return;
    gameHasPlayed = true;

    gameLetters.forEach((letter, index) => {
      const startDelay = index * 70;
      const scrambleDuration = 360;
      const scrambleSpeed = 45;

      const startTimeout = window.setTimeout(() => {
        const scramble = window.setInterval(() => {
          letter.textContent =
            alphabet[Math.floor(Math.random() * alphabet.length)];
        }, scrambleSpeed);
        scrambleIntervals.push(scramble);

        const finishTimeout = window.setTimeout(() => {
          window.clearInterval(scramble);
          letter.textContent = finalLetters[index];
          letter.classList.add("is-settled");
        }, scrambleDuration);
        scrambleTimeouts.push(finishTimeout);
      }, startDelay);

      scrambleTimeouts.push(startTimeout);
    });
  };

  const heading = gameLetters[0].closest(".programs__heading");

  if (heading && "IntersectionObserver" in window) {
    gameObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.999) {
          startGameScramble();
          gameObserver.unobserve(heading);
        }
      },
      {
        threshold: 1,
      },
    );

    gameObserver.observe(heading);
  } else {
    // Fallback for browsers without IntersectionObserver support.
    startGameScramble();
  }

  window.addEventListener("hk:reset-section-animations", () => {
    clearGameScramble();
    gameHasPlayed = false;
    gameLetters.forEach((letter, index) => {
      letter.textContent = finalLetters[index];
      letter.classList.remove("is-settled");
    });

    if (heading && gameObserver) {
      gameObserver.unobserve(heading);
      requestAnimationFrame(() => gameObserver.observe(heading));
    }
  });
}
