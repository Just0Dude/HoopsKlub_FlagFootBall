const form = document.querySelector("#contact-inquiry-form");
const status = document.querySelector("#contact-form-status");

form?.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!(form instanceof HTMLFormElement) || !form.reportValidity()) return;

  if (status instanceof HTMLElement) {
    status.textContent =
      "The inquiry form is ready, but message delivery has not been connected yet. Your message has not been sent.";
    status.dataset.state = "notice";
  }
});
