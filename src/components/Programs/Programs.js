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

  const startGameScramble = () => {
    gameLetters.forEach((letter, index) => {
      const startDelay = index * 70;
      const scrambleDuration = 360;
      const scrambleSpeed = 45;

      window.setTimeout(() => {
        const scramble = window.setInterval(() => {
          letter.textContent =
            alphabet[Math.floor(Math.random() * alphabet.length)];
        }, scrambleSpeed);

        window.setTimeout(() => {
          window.clearInterval(scramble);
          letter.textContent = finalLetters[index];
          letter.classList.add("is-settled");
        }, scrambleDuration);
      }, startDelay);
    });
  };

  const heading = gameLetters[0].closest(".programs__heading");

  if (heading && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.999) {
          startGameScramble();
          observer.disconnect();
        }
      },
      {
        threshold: 1,
      },
    );

    observer.observe(heading);
  } else {
    // Fallback for browsers without IntersectionObserver support.
    startGameScramble();
  }
}
