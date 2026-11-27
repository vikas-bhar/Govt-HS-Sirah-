(() => {
  const files = [
    ['assets/magazine-page-1.webp', 'Cover'],
    ['assets/magazine-page-2.webp', 'About the school'],
    ['assets/magazine-page-3.webp', 'People at school'],
    ['assets/magazine-page-4.webp', 'School photos'],
    ['assets/magazine-page-5.webp', 'School updates and contact']
  ];
  const overlay = document.getElementById('reader-overlay');
  if (!overlay) return;

  const book = document.getElementById('reader-book');
  const leftImage = document.getElementById('reader-left-img');
  const rightImage = document.getElementById('reader-right-img');
  const flip = document.getElementById('reader-flip');
  const flipFront = document.getElementById('reader-flip-front-img');
  const flipBack = document.getElementById('reader-flip-back-img');
  const count = document.getElementById('reader-count');
  const slider = document.getElementById('reader-slider');
  const sliderValue = document.getElementById('reader-slider-value');
  const previous = document.getElementById('reader-prev');
  const next = document.getElementById('reader-next');
  const soundButton = document.getElementById('reader-sound');
  const restartButton = document.getElementById('reader-restart');
  const opener = document.getElementById('open-book');
  const closer = document.getElementById('reader-close');
  let pageIndex = 0;
  let singlePage = false;
  let turning = false;
  let soundOn = false;
  let audioContext = null;
  let turnFallback = null;
  let lastFocus = null;
  let swipeStart = null;

  // Load the cover first, then only nearby pages as the reader opens and turns.
  const preloaded = new Set();
  function preloadNear(index) {
    [index - 1, index, index + 1, index + 2].forEach(i => {
      if (i < 0 || i >= files.length || preloaded.has(i)) return;
      preloaded.add(i);
      const image = new Image();
      image.decoding = 'async';
      image.src = files[i][0];
    });
  }

  function readingStops() { return singlePage ? files.map((_, index) => index) : [0, 1, 3]; }
  function syncSlider() {
    if (!slider) return;
    const stops = readingStops();
    const position = Math.max(0, stops.indexOf(pageIndex));
    slider.max = String(stops.length - 1);
    slider.value = String(position);
    slider.disabled = turning;
    const label = singlePage ? (pageIndex === 0 ? 'Cover' : `Page ${pageIndex + 1}`) : ['Cover', 'Pages 2–3', 'Pages 4–5'][position];
    if (sliderValue) sliderValue.textContent = label;
    slider.setAttribute('aria-valuetext', label);
  }

  function setMode() {
    const wasSingle = singlePage;
    singlePage = !!(window.matchMedia && window.matchMedia('(max-width: 700px)').matches);
    book.classList.toggle('single-page', singlePage);
    if (wasSingle && !singlePage && pageIndex > 0 && pageIndex % 2 === 0) pageIndex--;
    renderSpread();
  }

  function renderSpread() {
    if (singlePage) {
      leftImage.removeAttribute('src');
      leftImage.alt = '';
      rightImage.src = files[pageIndex][0];
      rightImage.alt = `Page ${pageIndex + 1}: ${files[pageIndex][1]}`;
      count.textContent = `Page ${pageIndex + 1} of ${files.length}`;
      syncSlider();
      previous.disabled = pageIndex === 0 || turning;
      next.disabled = pageIndex === files.length - 1 || turning;
      return;
    }
    const isCover = pageIndex === 0;
    if (isCover) {
      leftImage.removeAttribute('src');
      leftImage.alt = 'Inside cover';
      rightImage.src = files[0][0];
      rightImage.alt = `Page 1: ${files[0][1]}`;
      count.textContent = `Cover · Page 1 of ${files.length}`;
    } else {
      leftImage.src = files[pageIndex][0];
      leftImage.alt = `Page ${pageIndex + 1}: ${files[pageIndex][1]}`;
      const rightIndex = Math.min(pageIndex + 1, files.length - 1);
      rightImage.src = files[rightIndex][0];
      rightImage.alt = `Page ${rightIndex + 1}: ${files[rightIndex][1]}`;
      count.textContent = `Pages ${pageIndex + 1}–${rightIndex + 1} of ${files.length}`;
    }
    syncSlider();
    previous.disabled = pageIndex === 0 || turning;
    next.disabled = pageIndex >= files.length - 1 || turning;
  }

  function playPageSound() {
    if (!soundOn) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!audioContext) audioContext = new Audio();
      if (audioContext.state === 'suspended') audioContext.resume();
      const duration = 0.2;
      const buffer = audioContext.createBuffer(1, Math.floor(audioContext.sampleRate * duration), audioContext.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      const source = audioContext.createBufferSource();
      const filter = audioContext.createBiquadFilter();
      const gain = audioContext.createGain();
      source.buffer = buffer;
      filter.type = 'bandpass';
      filter.frequency.value = 1150;
      filter.Q.value = 0.6;
      gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.07, audioContext.currentTime + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
      source.connect(filter).connect(gain).connect(audioContext.destination);
      source.start();
    } catch (_) { /* Audio is optional; the book still works without it. */ }
  }

  function targetIndex(direction) {
    if (singlePage) return pageIndex + direction;
    if (direction > 0) return pageIndex === 0 ? 1 : pageIndex + 2;
    return pageIndex <= 1 ? 0 : pageIndex - 2;
  }

  function turn(direction) {
    if (turning) return;
    const target = targetIndex(direction);
    if (target < 0 || target >= files.length) return;
    turning = true;
    previous.disabled = true;
    next.disabled = true;
    if (slider) slider.disabled = true;
    playPageSound();

    let frontIndex, backIndex;
    if (singlePage) {
      frontIndex = pageIndex;
      backIndex = target;
      rightImage.src = files[target][0];
      rightImage.alt = `Page ${target + 1}: ${files[target][1]}`;
      flip.style.left = '0';
      flip.style.width = '100%';
    } else if (direction > 0) {
      const currentRight = pageIndex === 0 ? 0 : Math.min(pageIndex + 1, files.length - 1);
      const targetLeft = target;
      const targetRight = Math.min(target + 1, files.length - 1);
      frontIndex = currentRight;
      backIndex = targetLeft;
      rightImage.src = files[targetRight][0];
      rightImage.alt = `Page ${targetRight + 1}: ${files[targetRight][1]}`;
      flip.style.left = '50%';
      flip.style.width = '50%';
    } else {
      const currentLeft = pageIndex;
      const targetRight = target === 0 ? 0 : Math.min(target + 1, files.length - 1);
      frontIndex = currentLeft;
      backIndex = targetRight;
      if (target === 0) leftImage.removeAttribute('src');
      else {
        leftImage.src = files[target][0];
        leftImage.alt = `Page ${target + 1}: ${files[target][1]}`;
      }
      flip.style.left = '0';
      flip.style.width = '50%';
    }

    flipFront.src = files[frontIndex][0];
    flipFront.alt = files[frontIndex][1];
    flipBack.src = files[backIndex][0];
    flipBack.alt = files[backIndex][1];
    flip.classList.add('active');
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finish = () => {
      if (!turning) return;
      clearTimeout(turnFallback);
      flip.removeEventListener('transitionend', onEnd);
      pageIndex = target;
      turning = false;
      flip.classList.remove('flip-forward', 'flip-backward', 'active');
      flip.style.transition = 'none';
      flip.style.transform = 'none';
      flip.style.transformOrigin = '';
      flip.style.left = '';
      flip.style.width = '';
      renderSpread();
      preloadNear(pageIndex);
      void flip.offsetWidth;
      flip.style.transition = '';
    };
    const onEnd = event => { if (event.target === flip && event.propertyName === 'transform') finish(); };
    if (reduced) { finish(); return; }
    flip.addEventListener('transitionend', onEnd);
    flip.classList.add(direction > 0 ? 'flip-forward' : 'flip-backward');
    turnFallback = setTimeout(finish, 1000);
  }

  function openReader() {
    lastFocus = document.activeElement;
    overlay.hidden = false;
    document.body.classList.add('reader-open');
    setMode();
    preloadNear(pageIndex);
    closer.focus();
    if (overlay.requestFullscreen) {
      try { const promise = overlay.requestFullscreen(); if (promise?.catch) promise.catch(() => {}); } catch (_) { /* fixed full-window reader is the fallback */ }
    }
  }

  function closeReader() {
    overlay.hidden = true;
    document.body.classList.remove('reader-open');
    if (document.fullscreenElement === overlay && document.exitFullscreen) { const result = document.exitFullscreen(); if (result?.catch) result.catch(() => {}); }
    if (lastFocus) lastFocus.focus();
  }

  opener.addEventListener('click', openReader);
  closer.addEventListener('click', closeReader);
  previous.addEventListener('click', () => turn(-1));
  next.addEventListener('click', () => turn(1));
  if (slider) slider.addEventListener('input', () => {
    if (turning) return;
    const stops = readingStops();
    pageIndex = stops[Number(slider.value)] ?? 0;
    renderSpread();
    preloadNear(pageIndex);
  });
  restartButton.addEventListener('click', () => {
    if (turning) return;
    pageIndex = 0;
    renderSpread();
  });
  book.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.pointerType === 'mouse' && event.button !== 0) return;
    swipeStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
    try { book.setPointerCapture(event.pointerId); } catch (_) { /* capture is optional */ }
  });
  book.addEventListener('pointerup', event => {
    if (!swipeStart || swipeStart.id !== event.pointerId) return;
    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) >= 38 && Math.abs(dx) > Math.abs(dy) * 1.15) {
      event.preventDefault();
      turn(dx < 0 ? 1 : -1);
    }
  });
  book.addEventListener('pointercancel', () => { swipeStart = null; });
  soundButton.addEventListener('click', () => {
    soundOn = !soundOn;
    soundButton.textContent = `Sound: ${soundOn ? 'On' : 'Off'}`;
    soundButton.setAttribute('aria-pressed', String(soundOn));
    if (soundOn && audioContext && audioContext.state === 'suspended') audioContext.resume();
  });
  document.addEventListener('keydown', event => {
    if (overlay.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); closeReader(); return; }
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input,textarea,select,[contenteditable="true"]')) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); turn(1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); turn(-1); }
  });
  window.addEventListener('resize', () => { if (!overlay.hidden && !turning) setMode(); });
  overlay.addEventListener('click', event => { if (event.target === overlay) closeReader(); });
})();
