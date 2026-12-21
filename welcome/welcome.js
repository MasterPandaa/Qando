// Qando - Welcome & Onboarding Settings Controller

document.addEventListener('DOMContentLoaded', async () => {
  const heroMascot = document.getElementById('heroMascot');
  const optShowBadge = document.getElementById('optShowBadge');
  const optWatermark = document.getElementById('optWatermark');
  const optAutoReload = document.getElementById('optAutoReload');
  const optLaser = document.getElementById('optLaser');
  const previewLaser = document.getElementById('previewLaser');
  const previewTopPill = document.getElementById('previewTopPill');
  const previewWatermark = document.getElementById('previewWatermark');
  const previewBadge = document.getElementById('previewBadge');
  const previewQrMount = document.getElementById('previewQrMount');
  const step3QrMount = document.getElementById('step3QrMount');
  const saveStatus = document.getElementById('saveStatus');

  const hasChromeStorage = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
  let scanTimer = null;
  let saveTimer = null;

  // Render authentic scannable QR Codes for Step 3 and Live Stream Preview
  function mountRealQr(targetEl, text, size) {
    if (!targetEl || typeof QRCode === 'undefined') return;
    targetEl.textContent = '';
    new QRCode(targetEl, {
      text,
      width: size,
      height: size,
      colorDark: '#13171b',
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.H
    });
  }

  mountRealQr(step3QrMount, 'QANDO-LIVE-30FPS', 140);
  mountRealQr(previewQrMount, 'SAMPLE-QR-001', 240);

  // Interactive Living Mascot Scan Pulse
  function triggerMascotScan() {
    if (!heroMascot) return;
    heroMascot.dataset.state = 'scan';
    if (scanTimer) clearTimeout(scanTimer);
    scanTimer = setTimeout(() => {
      heroMascot.dataset.state = 'live';
    }, 1500);
  }

  if (heroMascot) {
    heroMascot.addEventListener('click', triggerMascotScan);
    heroMascot.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerMascotScan();
      }
    });
  }

  // Sync live visual preview with current toggles
  function updatePreview() {
    if (previewBadge) previewBadge.classList.toggle('hidden', !optShowBadge.checked);
    if (previewTopPill) previewTopPill.classList.toggle('hidden', !optWatermark.checked);
    if (previewWatermark) previewWatermark.classList.toggle('hidden', !optWatermark.checked);
    if (previewLaser) previewLaser.classList.toggle('active', optLaser.checked);
  }

  function flashSaved() {
    if (!saveStatus) return;
    saveStatus.textContent = '';
    const dot = document.createElement('span');
    dot.className = 'live-dot';
    saveStatus.appendChild(dot);
    saveStatus.appendChild(document.createTextNode(' Disimpan'));

    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveStatus.textContent = '';
      const d = document.createElement('span');
      d.className = 'live-dot';
      saveStatus.appendChild(d);
      saveStatus.appendChild(document.createTextNode(' Tersimpan'));
    }, 1400);
  }

  // Load initial state from chrome.storage.local
  if (hasChromeStorage) {
    try {
      const stored = await chrome.storage.local.get([
        'showBadge',
        'showWatermark',
        'autoReload',
        'scanEffect',
        'text'
      ]);
      optShowBadge.checked = stored.showBadge ?? true;
      optWatermark.checked = stored.showWatermark ?? true;
      optAutoReload.checked = stored.autoReload ?? true;
      optLaser.checked = stored.scanEffect === 'laser';

      if (stored.text) {
        const display = stored.text.length > 22 ? stored.text.substring(0, 20) + '...' : stored.text;
        mountRealQr(previewQrMount, stored.text, 240);
        if (previewWatermark) previewWatermark.textContent = `DATA: ${display}`;
        if (previewBadge) {
          const strong = previewBadge.querySelector('strong');
          if (strong) strong.textContent = display;
        }
      }
    } catch (err) {
      console.warn('[Qando Welcome] Storage read error:', err);
    }
  }

  updatePreview();

  async function savePreferences() {
    updatePreview();
    if (hasChromeStorage) {
      try {
        await chrome.storage.local.set({
          showBadge: optShowBadge.checked,
          showWatermark: optWatermark.checked,
          autoReload: optAutoReload.checked,
          scanEffect: optLaser.checked ? 'laser' : 'clean'
        });
      } catch (err) {
        console.warn('[Qando Welcome] Storage write error:', err);
      }
    }
    flashSaved();
  }

  [optShowBadge, optWatermark, optAutoReload, optLaser].forEach((input) => {
    input.addEventListener('change', savePreferences);
  });
});
