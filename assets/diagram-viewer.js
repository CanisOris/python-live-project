/* Display the supplied PNG exports at their original resolution or a chosen zoom. */
(() => {
  const documents = {
    overview: {
      title: 'Application overview',
      description: 'High-level application flow for browsing saved trails, requesting updates, validating edits, and displaying results or messages.',
      src: 'assets/codeatlas-application-overview.png',
      filename: 'applicationoverview.png',
      alt: 'CodeAtlas application overview: saved trail information, user choices, searches and updates, edit validation, and displayed results'
    },
    complete: {
      title: 'Complete application flowchart',
      description: 'Detailed application flow from a user request through saved-record operations, source downloads, validation, and the final page or map-data response.',
      src: 'assets/codeatlas-complete-flowchart.png',
      filename: 'completediagram.png',
      alt: 'Complete CodeAtlas flowchart: user stories, request handling, saved trail operations, provider downloads, error handling, and the final page or map-data response'
    }
  };
  const image = document.getElementById('diagram-image');
  const viewport = document.getElementById('diagram-viewport');
  const select = document.getElementById('diagram-select');
  const level = document.getElementById('diagram-zoom-level');
  const file = document.getElementById('diagram-file');
  const controls = [...document.querySelectorAll('.diagram-zoom button')];
  const zoomIn = document.getElementById('diagram-zoom-in');
  const zoomOut = document.getElementById('diagram-zoom-out');
  let scale = 1;
  let fitMode = 'width';
  let pan = null;

  function fitScale(mode) {
    const widthScale = Math.max(1, viewport.clientWidth - 34) / image.naturalWidth;
    const heightScale = Math.max(1, viewport.clientHeight - 34) / image.naturalHeight;
    return mode === 'all' ? Math.min(widthScale, heightScale, 1) : Math.min(widthScale, 1);
  }

  function render(nextScale, preservePosition = false, anchor = null) {
    if (!image.naturalWidth) return;
    stopPan();
    const viewportRect = viewport.getBoundingClientRect();
    const oldImageRect = image.getBoundingClientRect();
    const point = anchor || { x: viewport.clientWidth / 2, y: viewport.clientHeight / 2 };
    // Include image padding and centering when keeping a point in place.
    const imageX = (viewportRect.left + viewport.clientLeft + point.x - oldImageRect.left) / oldImageRect.width;
    const imageY = (viewportRect.top + viewport.clientTop + point.y - oldImageRect.top) / oldImageRect.height;
    scale = Math.max(0.02, Math.min(nextScale, 2));
    image.style.width = `${Math.round(image.naturalWidth * scale)}px`;
    image.style.height = `${Math.round(image.naturalHeight * scale)}px`;
    level.value = `${Math.round(scale * 100)}%`;
    zoomIn.disabled = scale >= 2;
    zoomOut.disabled = scale <= 0.02;
    const nextImageRect = image.getBoundingClientRect();
    const imageLeft = nextImageRect.left - viewportRect.left - viewport.clientLeft + viewport.scrollLeft;
    const imageTop = nextImageRect.top - viewportRect.top - viewport.clientTop + viewport.scrollTop;
    viewport.scrollLeft = preservePosition ? Math.max(0, imageLeft + imageX * nextImageRect.width - point.x) : 0;
    viewport.scrollTop = preservePosition ? Math.max(0, imageTop + imageY * nextImageRect.height - point.y) : 0;
  }

  function stopPan(event) {
    if (!pan || (event && event.pointerId !== undefined && event.pointerId !== pan.id)) return;
    const pointerId = pan.id;
    pan = null;
    viewport.classList.remove('is-panning');
    if (viewport.hasPointerCapture(pointerId)) viewport.releasePointerCapture(pointerId);
  }

  viewport.addEventListener('pointerdown', event => {
    // Touch keeps native scrolling. Mouse and pen can drag the image.
    if (!event.isPrimary || event.button !== 0 || event.pointerType === 'touch' ||
        !image.complete || !image.naturalWidth) return;
    const rect = viewport.getBoundingClientRect();
    const x = event.clientX - rect.left - viewport.clientLeft;
    const y = event.clientY - rect.top - viewport.clientTop;
    // Keep native scrollbar dragging available.
    if (x < 0 || y < 0 || x >= viewport.clientWidth || y >= viewport.clientHeight) return;
    event.preventDefault();
    viewport.focus({ preventScroll: true });
    pan = { id: event.pointerId, x: event.clientX, y: event.clientY,
      left: viewport.scrollLeft, top: viewport.scrollTop };
    viewport.setPointerCapture(event.pointerId);
    viewport.classList.add('is-panning');
  });
  viewport.addEventListener('pointermove', event => {
    if (!pan || event.pointerId !== pan.id) return;
    viewport.scrollLeft = pan.left + pan.x - event.clientX;
    viewport.scrollTop = pan.top + pan.y - event.clientY;
  });
  viewport.addEventListener('pointerup', stopPan);
  viewport.addEventListener('pointercancel', stopPan);
  viewport.addEventListener('lostpointercapture', stopPan);
  window.addEventListener('blur', stopPan);
  image.addEventListener('dragstart', event => event.preventDefault());

  viewport.addEventListener('wheel', event => {
    if (!event.ctrlKey || !Number.isFinite(event.deltaY) || event.deltaY === 0 ||
        !image.complete || !image.naturalWidth) return;
    // Suppress browser zoom only for Ctrl + wheel inside this viewer.
    event.preventDefault();
    stopPan();
    fitMode = null;
    const rect = viewport.getBoundingClientRect();
    const anchor = { x: event.clientX - rect.left - viewport.clientLeft,
      y: event.clientY - rect.top - viewport.clientTop };
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientHeight : 1;
    const delta = Math.max(-250, Math.min(250, event.deltaY * unit));
    render(scale * Math.exp(-delta * 0.002), true, anchor);
  }, { passive: false });

  function imageReady() {
    if (!image.naturalWidth) return;
    viewport.classList.add('diagram-ready');
    controls.forEach(button => { button.disabled = false; });
    fitMode = 'width';
    render(fitScale(fitMode));
    file.textContent = `Original export: ${documents[select.value].filename} · ${image.naturalWidth} × ${image.naturalHeight} pixels`;
  }

  function chooseDocument(key) {
    const selectedDocument = documents[key];
    if (!selectedDocument) return;
    stopPan();
    select.value = key;
    controls.forEach(button => { button.disabled = true; });
    document.getElementById('diagram-title').textContent = selectedDocument.title;
    document.getElementById('diagram-description').textContent = selectedDocument.description;
    const original = document.getElementById('diagram-original');
    const download = document.getElementById('diagram-download');
    original.href = selectedDocument.src;
    download.href = selectedDocument.src;
    download.download = selectedDocument.filename;
    image.alt = selectedDocument.alt;
    file.textContent = `Loading ${selectedDocument.filename}…`;
    image.src = selectedDocument.src;
    const url = new URL(window.location.href);
    url.searchParams.set('diagram', key);
    // A file:// preview can display both images even if history updates are unavailable.
    try { window.history.replaceState(null, '', url); } catch { /* Keep the selected image. */ }
    if (image.complete && image.naturalWidth) imageReady();
  }

  image.addEventListener('load', imageReady);
  image.addEventListener('error', () => {
    file.textContent = 'The diagram could not load. Use the original image link or return to the project overview.';
    controls.forEach(button => { button.disabled = true; });
  });
  select.addEventListener('change', () => chooseDocument(select.value));
  zoomIn.addEventListener('click', () => { fitMode = null; render(scale * 1.25, true); });
  zoomOut.addEventListener('click', () => { fitMode = null; render(scale / 1.25, true); });
  document.getElementById('diagram-fit-width').addEventListener('click', () => { fitMode = 'width'; render(fitScale(fitMode)); });
  document.getElementById('diagram-fit-all').addEventListener('click', () => { fitMode = 'all'; render(fitScale(fitMode)); });
  document.getElementById('diagram-actual-size').addEventListener('click', () => { fitMode = null; render(1); });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      if (fitMode && image.naturalWidth) render(fitScale(fitMode));
    }).observe(viewport);
  }
  const requested = new URLSearchParams(window.location.search).get('diagram');
  chooseDocument(Object.hasOwn(documents, requested) ? requested : 'overview');
})();
