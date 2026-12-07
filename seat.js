(() => {
  const plan = document.getElementById('seatPlan');
  const dialog = document.getElementById('seatDialog');
  const dialogPlan = dialog?.querySelector('.seat-dialog-plan');
  const openButton = document.getElementById('seatZoom');
  let opener = null;

  function prepareSvg(svg) {
    svg.removeAttribute('width');
    svg.removeAttribute('height');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Оригинальная схема зала Летнего театра: секторы, ряды, места, входы и сцена');
    svg.querySelectorAll('script').forEach(node => node.remove());
    return svg;
  }

  async function loadPlan() {
    if (!plan) return;
    try {
      const response = await fetch('img/seating-plan.svg');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const text = await response.text();
      const documentSvg = new DOMParser().parseFromString(text, 'image/svg+xml');
      if (documentSvg.querySelector('parsererror') || documentSvg.documentElement.nodeName.toLowerCase() !== 'svg') throw new Error('Invalid SVG');
      plan.replaceChildren(prepareSvg(document.importNode(documentSvg.documentElement, true)));
    } catch (_) {
      plan.innerHTML = '<img src="img/seating-plan.webp" alt="Оригинальная схема зала Летнего театра" width="2336" height="1287">';
    }
  }

  function closeDialog() {
    if (dialog?.open) dialog.close();
  }

  openButton?.addEventListener('click', () => {
    if (!dialog || !dialogPlan || !plan) return;
    opener = openButton;
    dialogPlan.textContent = '';
    const source = plan.firstElementChild;
    if (source) {
      const clone = source.cloneNode(true);
      clone.removeAttribute('id');
      clone.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
      dialogPlan.appendChild(clone);
    }
    dialog.showModal();
    dialog.querySelector('.seat-dialog-close')?.focus({ preventScroll: true });
  });
  dialog?.querySelector('.seat-dialog-close')?.addEventListener('click', closeDialog);
  dialog?.addEventListener('click', event => { if (event.target === dialog) closeDialog(); });
  dialog?.addEventListener('close', () => opener?.focus({ preventScroll: true }));

  const image = document.getElementById('venuePhoto');
  const modes = document.querySelectorAll('.sv-mode [data-photo]');
  const photos = {
    day: { src: 'img/b_sun.jpg', alt: 'Летний театр днём: сцена, зрительный зал и сосны' },
    evening: { src: 'img/b_night.jpg', alt: 'Летний театр на закате: сцена, зрительный зал и сосны' }
  };
  Object.values(photos).forEach(photo => { const preload = new Image(); preload.src = photo.src; });
  modes.forEach(button => button.addEventListener('click', () => {
    const photo = photos[button.dataset.photo];
    if (!photo || !image) return;
    image.src = photo.src;
    image.alt = photo.alt;
    modes.forEach(item => {
      const active = item === button;
      item.classList.toggle('on', active);
      item.setAttribute('aria-pressed', String(active));
    });
  }));

  loadPlan();
})();
