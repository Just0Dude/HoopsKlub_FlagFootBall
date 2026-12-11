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
