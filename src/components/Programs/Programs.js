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


// Scramble the "GAME" heading letters, then settle them into the right order.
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
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  gameLetters.forEach((letter, index) => {
    const startDelay = index * 125;
    const scrambleDuration = 760;
    const scrambleSpeed = 55;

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
}
