/* Keep image previews on the current page with a clear way to close them. */
(() => {
  const links = [...document.querySelectorAll('a[data-image-preview]')];
  if (!links.length) return;
  const dialog = document.createElement('dialog');
  if (typeof dialog.showModal !== 'function') return;
  dialog.className = 'image-preview';
  dialog.setAttribute('aria-labelledby', 'image-preview-title');
  dialog.setAttribute('aria-describedby', 'image-preview-help');
  dialog.innerHTML = `
    <div class="image-preview-header">
      <h2 id="image-preview-title">Image preview</h2>
      <button type="button" class="image-preview-close" aria-label="Close image preview" autofocus>Close <span aria-hidden="true">×</span></button>
    </div>
    <div class="image-preview-content"><img alt="" draggable="false"></div>
    <p id="image-preview-help" class="image-preview-help" role="status">Press Escape or use Close to return to this page.</p>`;
  document.body.append(dialog);
  const title = dialog.querySelector('h2');
  const image = dialog.querySelector('img');
  const close = dialog.querySelector('button');
  const help = dialog.querySelector('.image-preview-help');
  let opener = null;
  let startedOutside = false;

  function isOutside(event) {
    const rect = dialog.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom;
  }

  links.forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      startedOutside = false;
      title.textContent = link.dataset.previewTitle || 'Image preview';
      image.alt = link.querySelector('img')?.alt || title.textContent;
      help.textContent = 'Press Escape or use Close to return to this page.';
      // Diagram selection can change this link after the page loads.
      image.src = link.href;
      document.documentElement.classList.add('image-preview-open');
      dialog.showModal();
      close.focus();
    });
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('pointerdown', event => { startedOutside = isOutside(event); });
  dialog.addEventListener('click', event => {
    if (event.target === dialog && startedOutside && isOutside(event)) dialog.close();
  });
  // Native cancellation handles Escape and keeps keyboard focus inside the dialog.
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('image-preview-open');
    image.removeAttribute('src');
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    opener = null;
  });
  image.addEventListener('error', () => {
    help.textContent = 'The image could not load. Use Close or Escape to return to this page.';
  });
})();
