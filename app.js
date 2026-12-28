(() => {
  const TOTAL_MAIN = 14;
  const TOTAL_ALL = 21;

  // Chapter & speaker mapping matching MANPRO_PAB1_Editorial_Interactive-1.pptx (21 slides)
  const SLIDE_INFO = [
    { ch: '01 · OPENING', portal: 'PAB-1: Pilot Data Hall Modular 500 kW IT', speaker: 'Alonso · 0:00–0:20' },
    { ch: '01 · OPENING', portal: null, speaker: 'Alonso · 0:20–0:30' },
    { ch: '02 · BACKGROUND', portal: 'Konteks Nyata 2026 & Executive Summary', speaker: 'Alonso · 0:30–1:15' },
    { ch: '02 · BACKGROUND', portal: null, speaker: 'Alonso · 1:15–2:00' },
    { ch: '★ GOLDEN SLIDE', portal: 'Inti Solusi, WBS, Jalur Kritis W17 & Finansial', speaker: 'Alonso · 2:00–2:55' },
    { ch: '★ GOLDEN SLIDE', portal: null, speaker: 'Bagus · 2:55–3:35' },
    { ch: '★ GOLDEN SLIDE', portal: null, speaker: 'Bagus · 3:35–4:20' },
    { ch: '★ GOLDEN SLIDE', portal: null, speaker: 'Bagus · 4:20–5:05' },
    { ch: '★ GOLDEN SLIDE', portal: null, speaker: 'Prana · 5:05–6:00' },
    { ch: '04 · SOLUTION & IMPACT', portal: 'SDM RACI, Risk Matrix 5×5 & EVM W16', speaker: 'Prana · 6:00–6:50' },
    { ch: '04 · SOLUTION & IMPACT', portal: null, speaker: 'Farhan · 6:50–7:40' },
    { ch: '04 · SOLUTION & IMPACT', portal: null, speaker: 'Farhan · 7:40–8:30' },
    { ch: '05 · CLOSING', portal: 'Keputusan Conditional GO & Penutup', speaker: 'Farhan · 8:30–9:30' },
    { ch: '05 · CLOSING', portal: null, speaker: 'Kelompok 2 · Q&A' },
    { ch: 'LAMPIRAN Q&A', portal: 'Bank Bukti Teknis Q&A Dosen (A–F)', speaker: 'Bank Bukti Q&A' },
    { ch: 'LAMPIRAN Q&A', portal: null, speaker: 'Lampiran A · DCF' },
    { ch: 'LAMPIRAN Q&A', portal: null, speaker: 'Lampiran B · WBS' },
    { ch: 'LAMPIRAN Q&A', portal: null, speaker: 'Lampiran C · TCO' },
    { ch: 'LAMPIRAN Q&A', portal: null, speaker: 'Lampiran D · SDM' },
    { ch: 'LAMPIRAN Q&A', portal: null, speaker: 'Lampiran E · Risk' },
    { ch: 'LAMPIRAN Q&A', portal: null, speaker: 'Lampiran F · EVM' },
  ];

  const MODES = [
    { id: 'mode-blueprint', label: 'Blueprint' },
    { id: 'mode-editorial', label: 'Editorial' },
    { id: 'mode-instant', label: 'Instant' },
  ];

  let slidesData = [];
  let current = 1;
  let lastMainSlide = 1;
  let activeLayer = 'A';
  let isTransitioning = false;
  let modeIdx = 0;

  // DOM refs
  const stageFrame = document.getElementById('stageFrame');
  const viewport = document.getElementById('slideViewport');
  const layerA = document.getElementById('layerA');
  const layerB = document.getElementById('layerB');
  const imgA = document.getElementById('imgA');
  const imgB = document.getElementById('imgB');
  const sweep = document.getElementById('blueprintSweep');
  const portal = document.getElementById('chapterPortal');
  const portalKicker = document.getElementById('portalKicker');
  const portalTitle = document.getElementById('portalTitle');

  const speakerLabel = document.getElementById('speakerLabel');
  const chapterCrumb = document.getElementById('chapterCrumb');
  const slideCounter = document.getElementById('slideCounter');
  const progressFill = document.getElementById('progressFill');
  const bottomTitle = document.getElementById('bottomTitle');
  const transitionLabel = document.getElementById('transitionLabel');

  const qaDrawer = document.getElementById('qaDrawer');
  const notesDrawer = document.getElementById('notesDrawer');
  const notesSpeaker = document.getElementById('notesSpeaker');
  const notesSlideTitle = document.getElementById('notesSlideTitle');
  const notesContent = document.getElementById('notesContent');
  const gridModal = document.getElementById('gridModal');
  const laserDot = document.getElementById('laserDot');

  function pad2(n) { return String(n).padStart(2, '0'); }
  function imgSrc(n) { return `slides/slide-${pad2(n)}.webp`; }

  function preloadAround(n) {
    [n - 1, n + 1, n + 2].forEach(idx => {
      if (idx >= 1 && idx <= TOTAL_ALL) {
        const im = new Image();
        im.src = imgSrc(idx);
      }
    });
  }

  function updateHUD(n) {
    const info = SLIDE_INFO[n - 1] || SLIDE_INFO[0];
    const meta = slidesData[n - 1];
    speakerLabel.textContent = info.speaker;
    chapterCrumb.textContent = info.ch;
    slideCounter.textContent = n <= TOTAL_MAIN
      ? `${pad2(n)} / ${TOTAL_MAIN}`
      : `Q&A ${pad2(n - TOTAL_MAIN)} / 07`;

    const pct = n <= TOTAL_MAIN ? (n / TOTAL_MAIN) * 100 : 100;
    progressFill.style.width = `${pct}%`;

    const titleText = meta ? meta.title : `Slide ${pad2(n)}`;
    bottomTitle.textContent = titleText;
    notesSpeaker.textContent = `${info.ch} · ${info.speaker}`;
    notesSlideTitle.textContent = `Slide ${pad2(n)} — ${titleText}`;
    notesContent.textContent = (meta && meta.notes) ? meta.notes : 'Tidak ada catatan pembicara untuk slide ini.';

    // Update left chapter rail
    document.querySelectorAll('.rail-dot').forEach(dot => {
      const start = Number(dot.dataset.slide);
      dot.classList.remove('active');
      if (
        (start === 1 && n >= 1 && n <= 2) ||
        (start === 3 && n >= 3 && n <= 4) ||
        (start === 5 && n >= 5 && n <= 9) ||
        (start === 10 && n >= 10 && n <= 12) ||
        (start === 13 && n >= 13 && n <= 14) ||
        (start === 15 && n >= 15)
      ) {
        dot.classList.add('active');
      }
    });

    // Update grid active state
    document.querySelectorAll('.thumb-card').forEach(c => {
      c.classList.toggle('active', Number(c.dataset.slide) === n);
    });

    history.replaceState(null, '', `#${n}`);
    preloadAround(n);
  }

  function goTo(target, { skipPortal = false } = {}) {
    if (target < 1 || target > TOTAL_ALL || target === current || isTransitioning) return;
    if (target <= TOTAL_MAIN) lastMainSlide = target;

    const dir = target > current ? 'next' : 'prev';
    const prevInfo = SLIDE_INFO[current - 1];
    const nextInfo = SLIDE_INFO[target - 1];
    const mode = MODES[modeIdx].id;

    const outLayer = activeLayer === 'A' ? layerA : layerB;
    const inLayer = activeLayer === 'A' ? layerB : layerA;
    const inImg = activeLayer === 'A' ? imgB : imgA;

    inImg.src = imgSrc(target);
    inImg.alt = `Slide ${target}`;

    if (mode === 'mode-instant') {
      outLayer.className = 'slide-layer next';
      inLayer.className = 'slide-layer current';
      activeLayer = activeLayer === 'A' ? 'B' : 'A';
      current = target;
      updateHUD(current);
      return;
    }

    isTransitioning = true;
    stageFrame.classList.add('transitioning');
    viewport.classList.remove('mode-blueprint', 'mode-editorial');
    viewport.classList.add(mode);

    const crossedChapter = !skipPortal && prevInfo.ch !== nextInfo.ch && nextInfo.portal;

    const runSwap = () => {
      outLayer.className = `slide-layer current exit-${dir}`;
      inLayer.className = `slide-layer next enter-${dir}`;

      if (mode === 'mode-blueprint') {
        sweep.className = `blueprint-sweep sweep-${dir}`;
      }

      const dur = mode === 'mode-blueprint' ? 530 : 430;
      setTimeout(() => {
        outLayer.className = 'slide-layer next';
        inLayer.className = 'slide-layer current';
        sweep.className = 'blueprint-sweep';
        stageFrame.classList.remove('transitioning');
        activeLayer = activeLayer === 'A' ? 'B' : 'A';
        current = target;
        updateHUD(current);
        isTransitioning = false;
      }, dur);
    };

    if (crossedChapter) {
      portalKicker.textContent = nextInfo.ch;
      portalTitle.textContent = nextInfo.portal;
      portal.classList.remove('active');
      void portal.offsetWidth;
      portal.classList.add('active');
      setTimeout(() => {
        outLayer.className = 'slide-layer next';
        inLayer.className = 'slide-layer current';
        activeLayer = activeLayer === 'A' ? 'B' : 'A';
        current = target;
        updateHUD(current);
      }, 240);
      setTimeout(() => {
        portal.classList.remove('active');
        stageFrame.classList.remove('transitioning');
        isTransitioning = false;
      }, 700);
    } else {
      runSwap();
    }
  }

  function nextSlide() {
    if (current < TOTAL_ALL) goTo(current + 1);
  }
  function prevSlide() {
    if (current > 1) goTo(current - 1);
  }

  function toggleDrawer(el, btn) {
    const isOpen = el.classList.contains('open');
    qaDrawer.classList.remove('open');
    notesDrawer.classList.remove('open');
    document.getElementById('btnQA').classList.remove('active');
    document.getElementById('btnNotes').classList.remove('active');
    if (!isOpen) {
      el.classList.add('open');
      if (btn) btn.classList.add('active');
    }
  }

  function buildThumbGrid() {
    const mainGrid = document.getElementById('thumbGridMain');
    const qaGrid = document.getElementById('thumbGridQA');
    mainGrid.innerHTML = '';
    qaGrid.innerHTML = '';
    for (let i = 1; i <= TOTAL_ALL; i++) {
      const meta = slidesData[i - 1];
      const card = document.createElement('button');
      card.className = `thumb-card${i === current ? ' active' : ''}`;
      card.dataset.slide = String(i);
      card.innerHTML = `
        <img src="${imgSrc(i)}" alt="Slide ${i}" loading="lazy" />
        <div class="thumb-meta"><span class="thumb-num">${pad2(i)}</span>${meta ? meta.title : 'Slide ' + i}</div>
      `;
      card.addEventListener('click', () => {
        gridModal.classList.remove('open');
        goTo(i, { skipPortal: true });
      });
      (i <= TOTAL_MAIN ? mainGrid : qaGrid).appendChild(card);
    }
  }

  // Event Listeners
  document.getElementById('btnNext').addEventListener('click', nextSlide);
  document.getElementById('btnPrev').addEventListener('click', prevSlide);
  document.getElementById('btnHome').addEventListener('click', () => goTo(1, { skipPortal: true }));

  document.getElementById('btnTransition').addEventListener('click', () => {
    modeIdx = (modeIdx + 1) % MODES.length;
    transitionLabel.textContent = MODES[modeIdx].label;
  });

  document.getElementById('btnQA').addEventListener('click', () => toggleDrawer(qaDrawer, document.getElementById('btnQA')));
  document.getElementById('btnNotes').addEventListener('click', () => toggleDrawer(notesDrawer, document.getElementById('btnNotes')));
  document.getElementById('btnGrid').addEventListener('click', () => gridModal.classList.toggle('open'));

  document.getElementById('btnLaser').addEventListener('click', () => {
    const on = document.body.classList.toggle('laser-on');
    document.getElementById('btnLaser').classList.toggle('active', on);
  });

  document.getElementById('btnFullscreen').addEventListener('click', () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  });

  document.getElementById('btnReturnMain').addEventListener('click', () => {
    qaDrawer.classList.remove('open');
    document.getElementById('btnQA').classList.remove('active');
    goTo(lastMainSlide, { skipPortal: true });
  });

  document.querySelectorAll('.drawer-close').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.close;
      document.getElementById(id).classList.remove('open');
      if (id === 'qaDrawer') document.getElementById('btnQA').classList.remove('active');
      if (id === 'notesDrawer') document.getElementById('btnNotes').classList.remove('active');
    });
  });

  document.querySelectorAll('.rail-dot, .qa-item').forEach(el => {
    el.addEventListener('click', () => {
      const target = Number(el.dataset.slide);
      qaDrawer.classList.remove('open');
      document.getElementById('btnQA').classList.remove('active');
      goTo(target);
    });
  });

  // Laser pointer follow
  window.addEventListener('mousemove', e => {
    if (document.body.classList.contains('laser-on')) {
      laserDot.style.left = `${e.clientX}px`;
      laserDot.style.top = `${e.clientY}px`;
    }
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); nextSlide(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prevSlide(); }
    else if (e.key === 'Home') goTo(1, { skipPortal: true });
    else if (e.key === 'End') goTo(TOTAL_MAIN, { skipPortal: true });
    else if (e.key.toLowerCase() === 'q') toggleDrawer(qaDrawer, document.getElementById('btnQA'));
    else if (e.key.toLowerCase() === 'n') toggleDrawer(notesDrawer, document.getElementById('btnNotes'));
    else if (e.key.toLowerCase() === 'g') gridModal.classList.toggle('open');
    else if (e.key.toLowerCase() === 'l') {
      const on = document.body.classList.toggle('laser-on');
      document.getElementById('btnLaser').classList.toggle('active', on);
    }
    else if (e.key.toLowerCase() === 't') {
      modeIdx = (modeIdx + 1) % MODES.length;
      transitionLabel.textContent = MODES[modeIdx].label;
    }
    else if (e.key.toLowerCase() === 'h') document.body.classList.toggle('hud-hidden');
    else if (e.key.toLowerCase() === 'f') {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      else document.exitFullscreen().catch(() => {});
    }
    else if (e.key === 'Escape') {
      qaDrawer.classList.remove('open');
      notesDrawer.classList.remove('open');
      gridModal.classList.remove('open');
      document.getElementById('btnQA').classList.remove('active');
      document.getElementById('btnNotes').classList.remove('active');
    }
  });

  // Touch swipe support
  let touchX = 0;
  viewport.addEventListener('touchstart', e => { touchX = e.changedTouches[0].clientX; }, { passive: true });
  viewport.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 45) { dx < 0 ? nextSlide() : prevSlide(); }
  }, { passive: true });

  // Init
  fetch('slides-data.json')
    .then(r => r.json())
    .then(data => {
      slidesData = data;
      const hashNum = Number(location.hash.replace('#', ''));
      if (hashNum >= 1 && hashNum <= TOTAL_ALL) {
        current = hashNum;
        if (current <= TOTAL_MAIN) lastMainSlide = current;
        imgA.src = imgSrc(current);
        imgA.alt = `Slide ${current}`;
      }
      updateHUD(current);
      buildThumbGrid();
    })
    .catch(() => {
      updateHUD(current);
      buildThumbGrid();
    });

  window.addEventListener('hashchange', () => {
    const h = Number(location.hash.replace('#', ''));
    if (h >= 1 && h <= TOTAL_ALL && h !== current) {
      goTo(h, { skipPortal: true });
    }
  });
})();
