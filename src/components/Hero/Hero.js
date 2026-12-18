/* Apply CMS-provided image positioning without embedding styles in Astro markup. */
document.querySelectorAll("[data-object-position]").forEach((image) => {
  if (!(image instanceof HTMLImageElement)) return;

  const position = image.dataset.objectPosition?.trim();
  if (!position || !CSS.supports("object-position", position)) return;

  image.style.objectPosition = position;
});
