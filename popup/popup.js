// Qando - Popup Controller

document.addEventListener('DOMContentLoaded', async () => {
  const toggleBypass = document.getElementById('toggleBypass');
  const statusLabel = document.getElementById('statusLabel');
  const popupMascot = document.getElementById('popupMascot');
  const qrTextInput = document.getElementById('qrTextInput');
  const btnClear = document.getElementById('btnClear');
  const btnGenerate = document.getElementById('btnGenerate');
  const qrContainer = document.getElementById('qrContainer');
  const streamIndicator = document.getElementById('streamIndicator');
  const charCount = document.getElementById('charCount');
  const btnCopy = document.getElementById('btnCopy');
  const btnDownload = document.getElementById('btnDownload');
  const historyList = document.getElementById('historyList');
  const btnClearHistory = document.getElementById('btnClearHistory');
  const chkShowBadge = document.getElementById('chkShowBadge');
  const chkWatermark = document.getElementById('chkWatermark');
  const chkAutoReload = document.getElementById('chkAutoReload');
  const chkLaser = document.getElementById('chkLaser');
  const btnOpenTest = document.getElementById('btnOpenTest');
  const btnOpenWelcome = document.getElementById('btnOpenWelcome');
  const toast = document.getElementById('toast');
  const presetChips = document.querySelectorAll('.chip');

  const hasChromeStorage = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
  let currentQrDataUrl = '';
  let activeHistoryText = '';
  let toastTimer = null;
  let mascotTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2200);
  }

  function updateCharCount() {
    charCount.textContent = `${qrTextInput.value.length} karakter`;
  }
  qrTextInput.addEventListener('input', updateCharCount);

  function setMascotState(state) {
    if (!popupMascot) return;
    popupMascot.dataset.state = state;
  }

  function pulseMascotScan() {
    setMascotState('scan');
    if (mascotTimer) clearTimeout(mascotTimer);
    mascotTimer = setTimeout(() => {
      setMascotState(toggleBypass.checked ? 'live' : 'off');
    }, 1100);
  }

  function updateStatusUI(isEnabled) {
    toggleBypass.checked = isEnabled;
    if (isEnabled) {
      statusLabel.textContent = 'AKTIF';
      statusLabel.className = 'status-badge status-on';
      streamIndicator.classList.remove('hidden');
      setMascotState('live');
    } else {
      statusLabel.textContent = 'OFF';
      statusLabel.className = 'status-badge status-off';
      streamIndicator.classList.add('hidden');
      setMascotState('off');
    }
  }

  function createQrDataUrl(text) {
    return new Promise((resolve, reject) => {
      try {
        const tempDiv = document.createElement('div');
        tempDiv.style.display = 'none';
        document.body.appendChild(tempDiv);

        new QRCode(tempDiv, {
          text,
          width: 512,
          height: 512,
          colorDark: '#000000',
          colorLight: '#ffffff',
          correctLevel: QRCode.CorrectLevel.H
        });

        setTimeout(() => {
          const canvas = tempDiv.querySelector('canvas');
          if (canvas) {
            const dataUrl = canvas.toDataURL('image/png');
            document.body.removeChild(tempDiv);
            resolve(dataUrl);
            return;
          }
          const img = tempDiv.querySelector('img');
          if (img && img.src) {
            const dataUrl = img.src;
            document.body.removeChild(tempDiv);
            resolve(dataUrl);
            return;
          }
          document.body.removeChild(tempDiv);
          reject(new Error('Canvas/Img not found'));
        }, 30);
      } catch (err) {
        reject(err);
      }
    });
  }

  function displayQrImage(dataUrl) {
    currentQrDataUrl = dataUrl;
    qrContainer.textContent = '';
    const img = document.createElement('img');
    img.src = dataUrl;
    img.alt = 'Pratinjau QR Code';
    qrContainer.appendChild(img);
  }

  function renderHistory(items) {
    historyList.textContent = '';
    if (!items || items.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'history-empty';
      empty.textContent = 'Belum ada riwayat';
      historyList.appendChild(empty);
      return;
    }

    items.forEach((itemText) => {
      const itemEl = document.createElement('div');
      itemEl.className = `history-item ${itemText === activeHistoryText ? 'active' : ''}`;

      const textSpan = document.createElement('span');
      textSpan.className = 'history-text';
      textSpan.textContent = itemText;
      itemEl.appendChild(textSpan);

      if (itemText === activeHistoryText) {
        const tag = document.createElement('span');
        tag.className = 'history-tag';
        tag.textContent = 'AKTIF';
        itemEl.appendChild(tag);
      }

      itemEl.addEventListener('click', async () => {
        qrTextInput.value = itemText;
        updateCharCount();
        await activateText(itemText);
      });

      historyList.appendChild(itemEl);
    });
  }

  async function syncActiveTab(cfg, shouldReload = false) {
    if (typeof chrome === 'undefined' || !chrome.tabs) return false;
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const blocked = !tab || !tab.id || !tab.url ||
        tab.url.startsWith('chrome://') ||
        tab.url.startsWith('opera://') ||
        tab.url.startsWith('edge://') ||
        tab.url.startsWith('about:');
      if (blocked) return false;

      if (shouldReload) {
        await chrome.tabs.reload(tab.id);
        return true;
      }

      chrome.tabs.sendMessage(tab.id, { action: 'UPDATE_CONFIG', config: cfg }, (res) => {
        if (chrome.runtime.lastError || !res) {
          if (chrome.scripting) {
            chrome.scripting.executeScript({
              target: { tabId: tab.id },
              files: ['content/inject.js'],
              world: 'MAIN'
            }).catch(() => {});
          }
        }
      });
    } catch (e) {}
    return false;
  }

  async function activateText(textToActivate) {
    const text = (textToActivate !== undefined ? textToActivate : qrTextInput.value).trim();
    if (!text) {
      showToast('Masukkan teks terlebih dahulu');
      qrTextInput.focus();
      return;
    }

    try {
      const dataUrl = await createQrDataUrl(text);
      displayQrImage(dataUrl);
      activeHistoryText = text;

      let history = [text];
      if (hasChromeStorage) {
        const data = await chrome.storage.local.get(['history']);
        history = [text, ...(data.history || []).filter((h) => h !== text)].slice(0, 10);
      }

      const newConfig = {
        enabled: true,
        text,
        qrDataUrl: dataUrl,
        history,
        showBadge: chkShowBadge.checked,
        showWatermark: chkWatermark.checked,
        scanEffect: chkLaser.checked ? 'laser' : 'clean',
        autoReload: chkAutoReload.checked
      };

      if (hasChromeStorage) {
        await chrome.storage.local.set(newConfig);
      }

      updateStatusUI(true);
      pulseMascotScan();
      renderHistory(history);

      const didReload = await syncActiveTab(newConfig, chkAutoReload.checked);
      showToast(didReload ? 'Halaman dimuat ulang & QR aktif' : 'QR aktif & kamera siap');
    } catch (err) {
      console.error('[Qando] Generate error:', err);
      showToast('Gagal membuat QR Code');
    }
  }

  // Initialize from storage (with graceful fallback for local preview)
  const stored = hasChromeStorage
    ? await chrome.storage.local.get([
        'enabled',
        'text',
        'qrDataUrl',
        'history',
        'showWatermark',
        'showBadge',
        'scanEffect',
        'autoReload'
      ])
    : {};

  const isEnabled = stored.enabled ?? true;
  const initialText = stored.text || 'SAMPLE-QR-001';
  qrTextInput.value = initialText;
  updateCharCount();
  updateStatusUI(isEnabled);

  chkShowBadge.checked = stored.showBadge ?? true;
  chkWatermark.checked = stored.showWatermark ?? true;
  chkAutoReload.checked = stored.autoReload ?? true;
  chkLaser.checked = stored.scanEffect === 'laser';

  activeHistoryText = initialText;
  renderHistory(stored.history || [initialText]);

  if (stored.qrDataUrl) {
    displayQrImage(stored.qrDataUrl);
  } else {
    createQrDataUrl(initialText).then((url) => {
      displayQrImage(url);
      if (hasChromeStorage) {
        chrome.storage.local.set({ qrDataUrl: url, enabled: isEnabled });
      }
    }).catch(() => {});
  }

  toggleBypass.addEventListener('change', async () => {
    const newState = toggleBypass.checked;
    if (hasChromeStorage) {
      await chrome.storage.local.set({ enabled: newState });
    }
    updateStatusUI(newState);

    const cfg = hasChromeStorage ? await chrome.storage.local.get(null) : { enabled: newState };
    const didReload = await syncActiveTab(cfg, chkAutoReload.checked);

    if (newState) {
      showToast(didReload ? 'Halaman dimuat ulang & bypass aktif' : 'Bypass kamera diaktifkan');
    } else {
      showToast(didReload ? 'Halaman dimuat ulang & bypass nonaktif' : 'Bypass kamera dinonaktifkan');
    }
  });

  btnGenerate.addEventListener('click', async () => {
    await activateText();
  });

  presetChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      let val = chip.dataset.preset;
      if (val === 'random-uuid') {
        const rand = Math.floor(1000 + Math.random() * 9000);
        val = `QANDO-${Date.now().toString(36).toUpperCase()}-${rand}`;
      }
      qrTextInput.value = val;
      updateCharCount();
      activateText(val);
    });
  });

  btnClear.addEventListener('click', () => {
    qrTextInput.value = '';
    updateCharCount();
    qrTextInput.focus();
  });

  btnClearHistory.addEventListener('click', async () => {
    if (hasChromeStorage) {
      await chrome.storage.local.set({ history: [] });
    }
    renderHistory([]);
    showToast('Riwayat dibersihkan');
  });

  chkShowBadge.addEventListener('change', async () => {
    const isShow = chkShowBadge.checked;
    if (hasChromeStorage) {
      await chrome.storage.local.set({ showBadge: isShow });
      const cfg = await chrome.storage.local.get(null);
      await syncActiveTab(cfg, false);
    }
    showToast(isShow ? 'Dialog pojok diaktifkan' : 'Dialog pojok disembunyikan');
  });

  chkWatermark.addEventListener('change', async () => {
    if (hasChromeStorage) {
      await chrome.storage.local.set({ showWatermark: chkWatermark.checked });
    }
  });

  chkAutoReload.addEventListener('change', async () => {
    if (hasChromeStorage) {
      await chrome.storage.local.set({ autoReload: chkAutoReload.checked });
    }
  });

  chkLaser.addEventListener('change', async () => {
    if (hasChromeStorage) {
      await chrome.storage.local.set({ scanEffect: chkLaser.checked ? 'laser' : 'clean' });
    }
  });

  btnCopy.addEventListener('click', async () => {
    if (!currentQrDataUrl) {
      showToast('Belum ada gambar QR');
      return;
    }
    try {
      const res = await fetch(currentQrDataUrl);
      const blob = await res.blob();
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      showToast('Gambar QR disalin ke clipboard');
    } catch (err) {
      console.warn('[Qando] Clipboard write error:', err);
      showToast('Gagal menyalin gambar');
    }
  });

  btnDownload.addEventListener('click', () => {
    if (!currentQrDataUrl) {
      showToast('Belum ada gambar QR');
      return;
    }
    const cleanName = (qrTextInput.value || 'qrcode')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .substring(0, 24);
    const a = document.createElement('a');
    a.href = currentQrDataUrl;
    a.download = `Qando_${cleanName}.png`;
    a.click();
    showToast('Gambar QR diunduh');
  });

  btnOpenTest.addEventListener('click', () => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url: chrome.runtime.getURL('test/test-scanner.html') });
    }
  });

  if (btnOpenWelcome) {
    btnOpenWelcome.addEventListener('click', () => {
      if (typeof chrome !== 'undefined' && chrome.tabs) {
        chrome.tabs.create({ url: chrome.runtime.getURL('welcome/welcome.html') });
      }
    });
  }
});
