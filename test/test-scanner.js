// Qando - Built-in Test Scanner Logic

(async function () {
  const video = document.getElementById('videoElement');
  const btnStart = document.getElementById('btnStart');
  const btnStartLabel = document.getElementById('btnStartLabel');
  const btnDemo = document.getElementById('btnDemo');
  const btnDemoLabel = document.getElementById('btnDemoLabel');
  const cameraSelect = document.getElementById('cameraSelect');
  const resultText = document.getElementById('resultText');
  const logBox = document.getElementById('logBox');
  const scanCount = document.getElementById('scanCount');
  const viewportEmpty = document.getElementById('viewportEmpty');
  const overlayGuide = document.getElementById('overlayGuide');
  const camStatusPill = document.getElementById('camStatusPill');
  const camStatusText = document.getElementById('camStatusText');
  const scannerMascot = document.getElementById('scannerMascot');
  const mascotStateText = document.getElementById('mascotStateText');
  const btnCopyResult = document.getElementById('btnCopyResult');

  let currentStream = null;
  let detector = null;
  let scanInterval = null;
  let detections = 0;
  let lastScannedText = '';
  let scanPulseTimer = null;
  let isDemoEnabled = true;

  function updateCameraButton(isOpen) {
    if (btnStartLabel) {
      btnStartLabel.textContent = isOpen ? 'Tutup Kamera' : 'Buka Kamera';
    }
    btnStart.classList.toggle('btn-start', !isOpen);
    btnStart.classList.toggle('btn-stop', isOpen);
  }

  function updateDemoButton(enabled) {
    isDemoEnabled = Boolean(enabled);
    if (btnDemoLabel) {
      btnDemoLabel.textContent = isDemoEnabled ? 'Stop (Kamera Normal)' : 'Start (Demo QR)';
    }
    btnDemo.classList.toggle('btn-start', !isDemoEnabled);
    btnDemo.classList.toggle('btn-stop', isDemoEnabled);
  }

  async function applyBypassConfig(enabled) {
    let nextCfg = { enabled };
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      try {
        await chrome.storage.local.set({ enabled });
        nextCfg = await chrome.storage.local.get(null);
      } catch (e) {}
    } else {
      try {
        const attr = document.documentElement.getAttribute('data-qr-camera-config');
        const prev = attr ? JSON.parse(attr) : {};
        nextCfg = { ...prev, enabled };
      } catch (e) {}
    }
    document.documentElement.setAttribute('data-qr-camera-config', JSON.stringify(nextCfg));
    window.dispatchEvent(new CustomEvent('__QR_CAMERA_CONFIG__', { detail: nextCfg }));
    updateDemoButton(enabled);
    log(`Mode kamera: ${enabled ? 'Demo QR (Virtual)' : 'Kamera Normal'}`);
  }

  function log(msg, isHit = false) {
    const time = new Date().toLocaleTimeString();
    const item = document.createElement('div');
    item.className = isHit ? 'log-entry is-hit' : 'log-entry';
    item.textContent = `[${time}] ${msg}`;
    logBox.prepend(item);
  }

  function setUiState(state, message) {
    if (scannerMascot) scannerMascot.dataset.state = state;
    if (mascotStateText && message) mascotStateText.textContent = message;

    const isLive = state === 'live' || state === 'scan';
    if (camStatusPill) camStatusPill.classList.toggle('is-live', isLive);
    if (camStatusText) camStatusText.textContent = isLive ? 'Kamera Aktif' : 'Standby';
  }

  // Sync config from extension storage into page context
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    try {
      const stored = await chrome.storage.local.get(null);
      if (stored) {
        isDemoEnabled = stored.enabled ?? true;
        document.documentElement.setAttribute('data-qr-camera-config', JSON.stringify(stored));
        window.dispatchEvent(new CustomEvent('__QR_CAMERA_CONFIG__', { detail: stored }));
        log(`Config disinkronkan: ${stored.text || 'SAMPLE-QR-001'} (${isDemoEnabled ? 'AKTIF' : 'NONAKTIF'})`);
      }
    } catch (e) {}
  }
  updateCameraButton(false);
  updateDemoButton(isDemoEnabled);

  // Populate Cameras
  async function loadCameras() {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
        log('navigator.mediaDevices tidak didukung di browser ini.');
        return;
      }
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter((d) => d.kind === 'videoinput');
      cameraSelect.textContent = '';

      if (videoDevices.length === 0) {
        const opt = document.createElement('option');
        opt.text = 'Kamera Default (Auto)';
        cameraSelect.appendChild(opt);
      } else {
        videoDevices.forEach((dev, idx) => {
          const opt = document.createElement('option');
          opt.value = dev.deviceId;
          opt.text = dev.label || `Kamera ${idx + 1}`;
          if (dev.deviceId === 'qr-camera-virtual-id') {
            opt.selected = true;
          }
          cameraSelect.appendChild(opt);
        });
      }
      log(`Ditemukan ${videoDevices.length} perangkat video.`);
    } catch (e) {
      log('Gagal mendeteksi daftar kamera: ' + e.message);
    }
  }

  await loadCameras();

  // Initialize Barcode Detector if available
  if ('BarcodeDetector' in window) {
    try {
      detector = new BarcodeDetector({ formats: ['qr_code', 'code_128', 'code_39', 'ean_13'] });
      log('Native BarcodeDetector API aktif.');
    } catch (e) {
      log('Native BarcodeDetector tidak dapat diinisialisasi.');
    }
  } else {
    log('Browser tidak memiliki native BarcodeDetector API, scanner aktif dalam mode stream.');
  }

  async function openCamera() {
    const deviceId = cameraSelect.value;
    const constraints = {
      video: deviceId ? { deviceId: { exact: deviceId } } : true,
      audio: false
    };

    log('Meminta akses kamera via getUserMedia()...');
    currentStream = await navigator.mediaDevices.getUserMedia(constraints);
    video.srcObject = currentStream;
    await video.play();

    updateCameraButton(true);
    if (viewportEmpty) viewportEmpty.classList.add('hidden');
    if (overlayGuide) overlayGuide.classList.add('active');
    setUiState('live', 'Stream aktif, memindai QR Code...');
    resultText.textContent = 'Mendeteksi... Arahkan QR Code';
    resultText.classList.remove('detected');
    log('Kamera aktif! Memulai loop pembacaan barcode...');

    startScanning();
  }

  function closeCamera(resetMessage = true) {
    stopScanning();
    if (currentStream) {
      currentStream.getTracks().forEach((t) => t.stop());
      currentStream = null;
    }
    video.srcObject = null;
    updateCameraButton(false);
    if (viewportEmpty) viewportEmpty.classList.remove('hidden');
    if (overlayGuide) overlayGuide.classList.remove('active');
    if (resetMessage) {
      setUiState('off', 'Kamera dihentikan');
      resultText.textContent = 'Kamera dihentikan.';
      resultText.classList.remove('detected');
      log('Kamera ditutup.');
    }
  }

  // Toggle Camera (Buka Kamera <-> Tutup Kamera)
  btnStart.addEventListener('click', async () => {
    if (currentStream) {
      closeCamera(true);
      return;
    }
    try {
      btnStart.disabled = true;
      await openCamera();
    } catch (err) {
      log('Gagal membuka kamera: ' + err.message);
      setUiState('off', 'Gagal membuka kamera');
      updateCameraButton(false);
    } finally {
      btnStart.disabled = false;
    }
  });

  // Toggle Demo QR <-> Kamera Normal
  btnDemo.addEventListener('click', async () => {
    const nextEnabled = !isDemoEnabled;
    const wasOpen = Boolean(currentStream);
    if (wasOpen) closeCamera(false);
    await applyBypassConfig(nextEnabled);
    await loadCameras();
    if (wasOpen) {
      try {
        await openCamera();
      } catch (err) {
        log('Gagal memuat ulang kamera: ' + err.message);
        setUiState('off', 'Gagal membuka kamera');
      }
    }
  });

  // Copy last detected result
  if (btnCopyResult) {
    btnCopyResult.addEventListener('click', async () => {
      if (!lastScannedText) {
        log('Belum ada hasil scan untuk disalin.');
        return;
      }
      try {
        await navigator.clipboard.writeText(lastScannedText);
        const orig = btnCopyResult.textContent;
        btnCopyResult.textContent = 'Tersalin';
        setTimeout(() => { btnCopyResult.textContent = orig; }, 1400);
      } catch (e) {
        log('Gagal menyalin hasil ke clipboard.');
      }
    });
  }

  function startScanning() {
    if (scanInterval) clearInterval(scanInterval);

    scanInterval = setInterval(async () => {
      if (!video.videoWidth || !video.videoHeight || video.paused) return;

      if (detector) {
        try {
          const barcodes = await detector.detect(video);
          if (barcodes.length > 0) {
            const raw = barcodes[0].rawValue;
            if (raw) {
              handleDetected(raw, barcodes[0].format);
            }
          }
        } catch (e) {
          // Frame decode skip
        }
      } else {
        resultText.textContent = 'Stream video aktif. (Silakan uji di web scanner target)';
      }
    }, 200);
  }

  function stopScanning() {
    if (scanInterval) {
      clearInterval(scanInterval);
      scanInterval = null;
    }
  }

  function handleDetected(code, format) {
    if (code !== lastScannedText) {
      lastScannedText = code;
      detections++;
      scanCount.textContent = `Total: ${detections}`;
      resultText.textContent = `[${format}] ${code}`;
      resultText.classList.add('detected');
      log(`BERHASIL SCAN: "${code}" (${format})`, true);

      setUiState('scan', `Terdeteksi (${format})`);
      if (overlayGuide) overlayGuide.classList.add('is-detected');
      if (scanPulseTimer) clearTimeout(scanPulseTimer);
      scanPulseTimer = setTimeout(() => {
        if (overlayGuide) overlayGuide.classList.remove('is-detected');
        if (currentStream) {
          setUiState('live', 'Stream aktif, siap ganti QR real-time');
        }
      }, 1500);
    }
  }
})();
