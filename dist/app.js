(() => {
  'use strict';
  const dialog = document.querySelector('#contact-dialog');
  const form = document.querySelector('#inquiry-form');
  const status = document.querySelector('#form-status');
  let previousFocus = null;
  document.querySelector('#year').textContent = String(new Date().getFullYear());

  function openContact() {
    previousFocus = document.activeElement;
    status.textContent = '';
    dialog.showModal();
    document.body.classList.add('dialog-open');
    requestAnimationFrame(() => form.elements.name.focus());
  }
  function closeContact() { dialog.close(); }
  document.querySelectorAll('[data-contact]').forEach(button => button.addEventListener('click', openContact));
  document.querySelector('.dialog-close').addEventListener('click', closeContact);
  dialog.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    if (previousFocus && document.contains(previousFocus)) previousFocus.focus();
  });
  dialog.addEventListener('click', event => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) closeContact();
  });

  function brief() {
    const data = new FormData(form);
    return `A conversation with sunlabs\n\nName: ${String(data.get('name')).trim()}\nEmail: ${String(data.get('email')).trim()}\nInterest: ${data.get('interest')}\n\nProject\n${String(data.get('message')).trim()}\n\nCreated locally. This brief has not been sent.\n`;
  }
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch (_) { /* local fallback */ }
    }
    const field = document.createElement('textarea');
    field.value = text; field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.appendChild(field); field.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) { /* report below */ }
    field.remove(); return ok;
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const submit = form.querySelector('[type=submit]'); submit.disabled = true;
    try {
      const ok = await copyText(brief());
      status.textContent = ok ? 'Project brief copied. Nothing has been sent.' : 'Clipboard access is unavailable. Please use Download instead.';
    } catch (_) { status.textContent = 'Could not copy. Please use Download instead.'; }
    finally { submit.disabled = false; }
  });
  document.querySelector('#download-brief').addEventListener('click', () => {
    if (!form.reportValidity()) return;
    const url = URL.createObjectURL(new Blob([brief()], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'sunlabs-project-brief.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = 'Project brief downloaded. Nothing has been sent.';
  });

  const motion = document.querySelector('#motion-toggle');
  const art = document.querySelector('#workshop-art');
  const source = document.querySelector('#motion-source');
  if (motion && art && source) {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let override = false;
    let playing = !preference.matches;
    function updateMotion() {
      const src = playing ? 'assets/workshop-loop.gif' : 'assets/workshop-poster.jpg';
      source.media = 'all'; source.srcset = src; art.src = src;
      motion.setAttribute('aria-pressed', String(!playing));
      motion.setAttribute('aria-label', playing ? 'Pause background animation' : 'Play background animation');
      motion.querySelector('.motion-icon').textContent = playing ? 'Ⅱ' : '▷';
      motion.querySelector('.motion-label').textContent = playing ? 'Pause motion' : 'Play motion';
    }
    motion.addEventListener('click', () => { override = true; playing = !playing; updateMotion(); });
    preference.addEventListener('change', () => { if (!override) { playing = !preference.matches; updateMotion(); } });
    updateMotion();
  }
})();
